// ✅ SELESAI — satu-satunya "pintu" backend ke Gemini API (Flow 3 di README).
//
// Pemakaian:
//   const { data, model } = await askLLM({
//     system: "instruksi sistem",
//     user: "data + pertanyaan",
//     schema: RECOMMEND_SCHEMA,     // bentuk JSON yang dipaksakan ke Gemini
//     validate: validateRecommend,  // fungsi pengecek dari validators.js
//   });
//
// Yang ditangani di sini:
//   - batas waktu (timeout) tiap panggilan
//   - percobaan ulang hingga LLM_MAX_ATTEMPTS kali
//   - pindah ke model cadangan jika model utama sibuk (503) atau kuotanya habis (429)
//   - memastikan output adalah JSON valid dan lolos validasi
//
// API key HANYA dipakai di backend. Jangan pernah memanggil Gemini dari React.

import { config } from "../../config.js";
import { AppError } from "../../utils/response.js";

// GEMINI_API_BASE hanya untuk pengujian (misalnya server tiruan); biarkan kosong di .env
const API_BASE = process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com/v1beta/models";

// Urutan model untuk setiap percobaan, contoh dengan maxAttempts = 3:
//   [utama, utama, cadangan]
function buildAttemptPlan() {
  const { model, fallbackModel, maxAttempts } = config.gemini;
  const plan = Array(Math.max(1, maxAttempts)).fill(model);
  if (fallbackModel && fallbackModel !== model && plan.length > 1) {
    plan[plan.length - 1] = fallbackModel;
  }
  return plan;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Satu kali panggilan ke Gemini. Melempar error dengan properti "kind"
// supaya askLLM tahu apakah perlu mencoba ulang.
async function callGeminiOnce({ model, system, user, schema, temperature }) {
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      temperature,
      responseMimeType: "application/json",
      ...(schema && { responseSchema: schema }),
    },
  };

  let response;
  try {
    response = await fetch(`${API_BASE}/${model}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": config.gemini.apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(config.gemini.timeoutMs),
    });
  } catch (err) {
    const kind = err.name === "TimeoutError" ? "timeout" : "network";
    throw Object.assign(new Error(`Gemini ${kind}: ${err.message}`), { kind });
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    const kindByStatus = {
      400: "bad_request",
      401: "auth",
      403: "auth",
      404: "model_not_found",
      429: "quota",
    };
    const kind = kindByStatus[response.status] || (response.status >= 500 ? "server_busy" : "unknown");
    throw Object.assign(new Error(`Gemini HTTP ${response.status}: ${detail.slice(0, 300)}`), {
      kind,
      status: response.status,
    });
  }

  const data = await response.json();
  const candidate = data.candidates?.[0];
  const text = candidate?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";

  if (!text) {
    const reason = candidate?.finishReason || data.promptFeedback?.blockReason || "EMPTY";
    throw Object.assign(new Error(`Gemini tidak mengembalikan teks (alasan: ${reason})`), {
      kind: "invalid_output",
    });
  }

  // Jaga-jaga jika model membungkus JSON dengan ```json ... ```
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw Object.assign(new Error("Output Gemini bukan JSON yang valid"), { kind: "invalid_output" });
  }
}

export async function askLLM({ system, user, schema, validate, temperature = 0.4 }) {
  if (!config.gemini.apiKey) {
    throw new AppError(503, "AI_NOT_CONFIGURED", "AI belum dikonfigurasi. Isi GEMINI_API_KEY di server/.env.");
  }

  const plan = buildAttemptPlan();
  let lastError;

  for (let i = 0; i < plan.length; i++) {
    let model = plan[i];
    // Jika model utama sudah terbukti tidak bisa dipakai (kuota habis / tidak ditemukan),
    // langsung lompat ke model cadangan.
    if (lastError && ["quota", "model_not_found"].includes(lastError.kind)) {
      model = config.gemini.fallbackModel || model;
    }

    try {
      const raw = await callGeminiOnce({ model, system, user, schema, temperature });
      const result = validate ? validate(raw) : { ok: true, value: raw };
      if (!result.ok) {
        throw Object.assign(new Error(`Validasi gagal: ${result.error}`), { kind: "invalid_output" });
      }
      if (i > 0) console.log(`✅ Gemini berhasil di percobaan ke-${i + 1} (${model})`);
      return { data: result.value, model };
    } catch (err) {
      lastError = err;
      console.warn(`⚠️  Percobaan ${i + 1}/${plan.length} (${model}) gagal: ${err.message}`);

      // Error yang tidak akan membaik walau dicoba ulang → berhenti sekarang
      if (["auth", "bad_request"].includes(err.kind)) break;
      // Jeda singkat sebelum mencoba lagi (1 detik, 2 detik, ...)
      if (i < plan.length - 1) await sleep(1000 * (i + 1));
    }
  }

  throw toAppError(lastError);
}

// Mengubah error teknis menjadi pesan yang ramah untuk pengguna
function toAppError(err) {
  switch (err?.kind) {
    case "auth":
      return new AppError(503, "AI_AUTH_FAILED", "API key Gemini tidak valid. Cek GEMINI_API_KEY di server/.env.");
    case "quota":
      return new AppError(429, "AI_QUOTA_EXCEEDED", "Kuota AI hari ini sudah habis. Coba lagi nanti sore.");
    case "timeout":
      return new AppError(504, "AI_TIMEOUT", "AI terlalu lama merespons. Silakan coba lagi.");
    case "invalid_output":
      return new AppError(502, "AI_INVALID_OUTPUT", "Jawaban AI tidak bisa dibaca. Silakan coba lagi.");
    case "network":
      return new AppError(503, "AI_UNAVAILABLE", "Tidak bisa terhubung ke AI. Cek koneksi internet.");
    default:
      return new AppError(503, "AI_UNAVAILABLE", "AI sedang sibuk, silakan coba lagi.");
  }
}
