// ✅ SELESAI — endpoint fitur AI. Semua pemanggilan Gemini lewat askLLM() di services/llm/geminiClient.js.
// Pola setiap fungsi: validasi input → ambil profil → susun prompt → askLLM → kirim hasil.

import { pool } from "../db/index.js";
import { askLLM } from "../services/llm/geminiClient.js";
import {
  buildRecommendPrompt,
  buildCheckPlantPrompt,
  buildCareJourneyPrompt,
  buildAdvicePrompt,
  buildEvaluatePrompt,
} from "../services/llm/prompts.js";
import {
  validateRecommend,
  validateCheckPlant,
  validateCareJourney,
  validateAdvice,
  makeEvaluateValidator,
} from "../services/llm/validators.js";
import { getFallbackJourney } from "../services/fallbackJourneys.js";
import { getProfileOrThrow } from "../services/profileService.js";
import {
  getOwnedPlantOrThrow,
  getTaskStats,
  getJournalForPrompt,
  parsePlantId,
} from "../services/plantService.js";
import { ok, AppError } from "../utils/response.js";
import { todayString } from "../utils/date.js";
import { PLANT_TYPES } from "../utils/constants.js";

const cleanText = (value, max) => String(value ?? "").trim().slice(0, max);

// ---------------------------------------------------------------------------
// POST /api/ai/recommend 🔒 (Flow 5)
// body: { planting_location?, preferences: { goal, patience, care_level }, rejected?: [] }
// ---------------------------------------------------------------------------
export async function recommend(req, res) {
  const { planting_location, preferences, rejected } = req.body ?? {};

  if (!preferences?.goal || !preferences?.patience || !preferences?.care_level) {
    throw new AppError(400, "VALIDATION_ERROR", "Lengkapi semua preferensi terlebih dahulu.");
  }

  const profile = await getProfileOrThrow(req.user.id);
  const prompt = buildRecommendPrompt({
    profile,
    plantingLocation: cleanText(planting_location, 255),
    preferences: {
      goal: cleanText(preferences.goal, 100),
      patience: cleanText(preferences.patience, 100),
      care_level: cleanText(preferences.care_level, 100),
    },
    rejected: Array.isArray(rejected) ? rejected.slice(0, 20).map((r) => cleanText(r, 100)) : [],
  });

  const { data, model } = await askLLM({ ...prompt, validate: validateRecommend, temperature: 0.7 });
  return ok(res, { ...data, model });
}

// ---------------------------------------------------------------------------
// POST /api/ai/check-plant 🔒 (Flow 4)
// body: { plant_name, planting_location? }
// ---------------------------------------------------------------------------
export async function checkPlant(req, res) {
  const plantName = cleanText(req.body?.plant_name, 100);
  if (!plantName) {
    throw new AppError(400, "VALIDATION_ERROR", "Nama tanaman wajib diisi.", {
      plant_name: "Nama tanaman wajib diisi.",
    });
  }

  const profile = await getProfileOrThrow(req.user.id);
  const prompt = buildCheckPlantPrompt({
    profile,
    plantingLocation: cleanText(req.body?.planting_location, 255),
    plantName,
  });

  // temperature rendah supaya jawaban "cocok / tidak cocok" lebih konsisten
  const { data, model } = await askLLM({ ...prompt, validate: validateCheckPlant, temperature: 0.2 });
  return ok(res, { ...data, model });
}

// ---------------------------------------------------------------------------
// POST /api/ai/care-journey 🔒 (Flow 6) — hanya PRATINJAU, belum disimpan
// body: { plant_name, plant_type?, planting_location?, risk_note?, revision_note? }
// ---------------------------------------------------------------------------
export async function careJourney(req, res) {
  const plantName = cleanText(req.body?.plant_name, 100);
  if (!plantName) throw new AppError(400, "VALIDATION_ERROR", "Nama tanaman wajib diisi.");
  const plantType = PLANT_TYPES.includes(req.body?.plant_type) ? req.body.plant_type : undefined;

  const profile = await getProfileOrThrow(req.user.id);
  const prompt = buildCareJourneyPrompt({
    profile,
    plantingLocation: cleanText(req.body?.planting_location, 255),
    plantName,
    plantType,
    riskNote: cleanText(req.body?.risk_note, 500),
    revisionNote: cleanText(req.body?.revision_note, 500),
  });

  try {
    const { data, model } = await askLLM({ ...prompt, validate: validateCareJourney });
    // Pertahankan nama dan jenis yang dipilih pengguna
    const journey = {
      ...data,
      plant_name: plantName,
      plant_type: plantType || data.plant_type,
      is_fallback: false,
    };
    return ok(res, { journey, model });
  } catch (err) {
    // Kuota habis atau key salah: jangan disembunyikan, biarkan pengguna tahu
    if (["AI_QUOTA_EXCEEDED", "AI_AUTH_FAILED", "AI_NOT_CONFIGURED"].includes(err.code)) throw err;
    console.warn("Care journey memakai fallback:", err.message);
    return ok(res, { journey: getFallbackJourney(plantName, plantType), model: null });
  }
}

// ---------------------------------------------------------------------------
// POST /api/ai/advice 🔒 (Flow 7, fitur tambahan)
// body: { journal_id } — membuat (ulang) saran untuk entri jurnal yang ditandai bermasalah
// ---------------------------------------------------------------------------
export async function advice(req, res) {
  const journalId = Number(req.body?.journal_id);
  if (!Number.isInteger(journalId) || journalId <= 0) {
    throw new AppError(400, "VALIDATION_ERROR", "journal_id tidak valid.");
  }

  const [rows] = await pool.query(
    `SELECT j.id, j.plant_id, j.note FROM journal_entries j
     JOIN plants p ON p.id = j.plant_id
     WHERE j.id = ? AND p.user_id = ?`,
    [journalId, req.user.id]
  );
  if (rows.length === 0) throw new AppError(404, "JOURNAL_NOT_FOUND", "Catatan jurnal tidak ditemukan.");

  const adviceData = await generateAdviceForEntry(rows[0], req.user.id);
  return ok(res, { journal_id: journalId, ai_advice: adviceData });
}

// Dipakai juga oleh journalController saat jurnal baru ditandai bermasalah
export async function generateAdviceForEntry(entry, userId) {
  const plant = await getOwnedPlantOrThrow(entry.plant_id, userId);
  const profile = await getProfileOrThrow(userId);
  const recentNotes = (await getJournalForPrompt(plant.id, { limit: 6 }))
    .filter((n) => n.catatan !== entry.note)
    .slice(0, 5);

  const prompt = buildAdvicePrompt({ profile, plant, note: entry.note, recentNotes });
  const { data } = await askLLM({ ...prompt, validate: validateAdvice, temperature: 0.3 });

  await pool.query("UPDATE journal_entries SET ai_advice = ? WHERE id = ?", [
    JSON.stringify(data),
    entry.id,
  ]);
  return data;
}

// ---------------------------------------------------------------------------
// POST /api/ai/evaluate/:plantId 🔒 (Flow 8, fitur tambahan)
// Meringkas progres sejak evaluasi terakhir dan mengusulkan perubahan jadwal.
// Hasil disimpan di tabel evaluations dengan accepted = NULL (belum diputuskan).
// ---------------------------------------------------------------------------
export async function evaluate(req, res) {
  const plantId = parsePlantId(req.params.plantId);
  const plant = await getOwnedPlantOrThrow(plantId, req.user.id);
  if (plant.status !== "growing") {
    throw new AppError(409, "PLANT_ARCHIVED", "Evaluasi hanya untuk tanaman yang masih tumbuh.");
  }

  const [[last]] = await pool.query(
    "SELECT MAX(created_at) AS last_at FROM evaluations WHERE plant_id = ?",
    [plantId]
  );
  const sinceDateTime = last.last_at || `${plant.start_date} 00:00:00`;
  const today = todayString();

  const taskStats = await getTaskStats(plantId, { sinceDate: sinceDateTime.slice(0, 10), untilDate: today });
  const journal = await getJournalForPrompt(plantId, { sinceDateTime, limit: 10 });
  const [titleRows] = await pool.query(
    `SELECT DISTINCT title FROM tasks WHERE plant_id = ? AND status = 'pending' AND due_date > ?`,
    [plantId, today]
  );
  const taskTitles = titleRows.map((r) => r.title);

  const profile = await getProfileOrThrow(req.user.id);
  const prompt = buildEvaluatePrompt({ profile, plant, taskStats, taskTitles, journal });
  const { data } = await askLLM({
    ...prompt,
    validate: makeEvaluateValidator(taskTitles),
    temperature: 0.3,
  });

  // Jika tidak ada usulan, evaluasi langsung dianggap "diterima" (tidak ada yang perlu diputuskan)
  const accepted = data.suggested_changes.length === 0 ? true : null;
  const [result] = await pool.query(
    "INSERT INTO evaluations (plant_id, summary, suggested_changes_json, accepted) VALUES (?, ?, ?, ?)",
    [plantId, data.summary, JSON.stringify(data.suggested_changes), accepted]
  );

  return ok(res, {
    evaluation: {
      id: result.insertId,
      summary: data.summary,
      suggested_changes: data.suggested_changes,
      accepted,
      task_stats: taskStats,
    },
  });
}
