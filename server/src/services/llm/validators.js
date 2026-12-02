// Validasi output Gemini SEBELUM dikirim ke frontend (README bagian 5: backend
// tidak boleh meneruskan output LLM tanpa divalidasi).
//
// Setiap validator menerima objek hasil JSON.parse dan mengembalikan:
//   { ok: true, value: <data yang sudah dirapikan> }   atau
//   { ok: false, error: "alasan" }
// Jika ok: false, askLLM() akan menganggapnya gagal dan mencoba ulang.

import { DIFFICULTIES, PLANT_TYPES, SCHEDULE_LIMITS } from "../../utils/constants.js";

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const text = (v) => (typeof v === "string" ? v.trim() : "");
const fail = (error) => ({ ok: false, error });

// Membuang awalan "Tanaman " yang kadang masih ditulis model
function cleanPlantName(name) {
  return text(name).replace(/^tanaman\s+/i, "");
}

function cleanPlantType(value) {
  const v = text(value).toLowerCase();
  return PLANT_TYPES.includes(v) ? v : "lainnya";
}

function toInt(value, min, max) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}

// ---------------------------------------------------------------------------
export function validateCheckPlant(raw) {
  if (!isObject(raw)) return fail("bukan objek");
  if (typeof raw.recognized !== "boolean") return fail("recognized bukan boolean");

  const recognized = raw.recognized;
  const normalizedName = cleanPlantName(raw.normalized_name);
  if (recognized && !normalizedName) return fail("normalized_name kosong");

  const reason = text(raw.reason);
  if (!reason) return fail("reason kosong");

  const suitable = recognized && raw.suitable === true;
  const alternatives = Array.isArray(raw.alternatives)
    ? raw.alternatives
        .filter(isObject)
        .map((a) => ({ name: cleanPlantName(a.name), reason: text(a.reason) }))
        .filter((a) => a.name && a.reason)
        .slice(0, 3)
    : [];
  if (recognized && !suitable && alternatives.length === 0) return fail("alternatif kosong");

  return {
    ok: true,
    value: {
      recognized,
      normalized_name: normalizedName,
      plant_type: cleanPlantType(raw.plant_type),
      suitable,
      reason,
      alternatives: suitable ? [] : alternatives,
    },
  };
}

// ---------------------------------------------------------------------------
export function validateRecommend(raw) {
  if (!isObject(raw) || !Array.isArray(raw.recommendations)) return fail("recommendations bukan array");

  const recommendations = raw.recommendations
    .filter(isObject)
    .map((r) => {
      const plantType = cleanPlantType(r.plant_type);
      const difficulty = text(r.difficulty).toLowerCase();
      return {
        name: cleanPlantName(r.name),
        plant_type: plantType,
        reason: text(r.reason),
        difficulty: DIFFICULTIES.includes(difficulty) ? difficulty : "sedang",
        // Tanaman hias tidak punya waktu panen
        harvest_time: plantType === "hias" ? "" : text(r.harvest_time),
        estimated_cost: text(r.estimated_cost),
      };
    })
    .filter((r) => r.name && r.reason);

  if (recommendations.length < 3) return fail(`hanya ${recommendations.length} rekomendasi valid`);
  return { ok: true, value: { recommendations: recommendations.slice(0, 3) } };
}

// ---------------------------------------------------------------------------
export function validateCareJourney(raw) {
  if (!isObject(raw) || !Array.isArray(raw.phases) || raw.phases.length === 0) {
    return fail("phases kosong");
  }

  let totalDays = 0;
  const phases = [];

  for (const p of raw.phases.filter(isObject).slice(0, 6)) {
    const name = text(p.name);
    const duration = toInt(p.duration_days, 1, SCHEDULE_LIMITS.maxDays);
    if (!name || duration === null) continue;

    const tasks = (Array.isArray(p.tasks) ? p.tasks : [])
      .filter(isObject)
      .map((t) => ({
        title: text(t.title).slice(0, 150),
        frequency_days: toInt(t.frequency_days, 0, SCHEDULE_LIMITS.maxDays) ?? 0,
        description: text(t.description),
      }))
      .filter((t) => t.title);

    const tips = (Array.isArray(p.tips) ? p.tips : []).map(text).filter(Boolean).slice(0, 3);

    if (totalDays >= SCHEDULE_LIMITS.maxDays) break;
    const cappedDuration = Math.min(duration, SCHEDULE_LIMITS.maxDays - totalDays);
    totalDays += cappedDuration;
    phases.push({ name, duration_days: cappedDuration, tasks, tips });
  }

  if (phases.length === 0) return fail("tidak ada fase yang valid");
  if (phases.every((p) => p.tasks.length === 0)) return fail("tidak ada tugas sama sekali");

  return {
    ok: true,
    value: {
      plant_name: cleanPlantName(raw.plant_name),
      plant_type: cleanPlantType(raw.plant_type),
      phases,
    },
  };
}

// ---------------------------------------------------------------------------
const cleanList = (value, max) =>
  (Array.isArray(value) ? value : []).map(text).filter(Boolean).slice(0, max);

export function validateAdvice(raw) {
  if (!isObject(raw)) return fail("bukan objek");
  const advice = cleanList(raw.advice, 5);
  if (advice.length === 0) return fail("advice kosong");
  const urgency = ["rendah", "sedang", "tinggi"].includes(text(raw.urgency)) ? text(raw.urgency) : "sedang";
  return { ok: true, value: { possible_causes: cleanList(raw.possible_causes, 3), advice, urgency } };
}

// allowedTitles: judul tugas yang benar-benar ada, supaya AI tidak mengarang tugas baru
export function makeEvaluateValidator(allowedTitles) {
  const byLower = new Map(allowedTitles.map((t) => [t.toLowerCase(), t]));
  return (raw) => {
    if (!isObject(raw)) return fail("bukan objek");
    const summary = text(raw.summary);
    if (!summary) return fail("summary kosong");
    const suggested_changes = (Array.isArray(raw.suggested_changes) ? raw.suggested_changes : [])
      .filter(isObject)
      .map((c) => ({
        task_title: byLower.get(text(c.task_title).toLowerCase()),
        new_frequency_days: toInt(c.new_frequency_days, 1, 30),
        reason: text(c.reason),
      }))
      .filter((c) => c.task_title && c.new_frequency_days && c.reason)
      .slice(0, 3);
    return { ok: true, value: { summary, suggested_changes } };
  };
}

export function validateLesson(raw) {
  if (!isObject(raw)) return fail("bukan objek");
  const summary = text(raw.summary);
  if (!summary) return fail("summary kosong");
  return {
    ok: true,
    value: {
      summary,
      went_well: cleanList(raw.went_well, 3),
      to_improve: cleanList(raw.to_improve, 3),
      next_suggestion: text(raw.next_suggestion),
    },
  };
}
