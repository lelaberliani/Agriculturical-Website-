// ✅ SELESAI — tanaman milik pengguna (Flow 6 simpan, detail, status, arsip, evaluasi).
// PENTING: setiap query wajib memakai "user_id = req.user.id" (lewat getOwnedPlantOrThrow)
// supaya pengguna tidak bisa membuka atau mengubah tanaman milik orang lain.

import { pool } from "../db/index.js";
import { ok, AppError } from "../utils/response.js";
import { buildTasksFromJourney } from "../services/scheduleBuilder.js";
import { validateCareJourney, validateLesson } from "../services/llm/validators.js";
import { buildLessonPrompt } from "../services/llm/prompts.js";
import { askLLM } from "../services/llm/geminiClient.js";
import { getProfileOrThrow } from "../services/profileService.js";
import {
  getOwnedPlantOrThrow,
  getTaskStats,
  getJournalForPrompt,
  parseJson,
  parsePlantId,
} from "../services/plantService.js";
import { todayString, isValidDateString, addDays } from "../utils/date.js";
import { PLANT_TYPES, SCHEDULE_LIMITS } from "../utils/constants.js";
import { deletePhotoFiles } from "../middleware/upload.js";

const EVALUATION_INTERVAL_DAYS = 7;

// ---------------------------------------------------------------------------
// GET /api/plants 🔒 — daftar tanaman + progres tugas + penanda evaluasi mingguan
// ---------------------------------------------------------------------------
export async function listPlants(req, res) {
  const [rows] = await pool.query(
    `SELECT p.id, p.plant_name, p.plant_type, p.nickname, p.planting_location,
            p.status, p.start_date, p.created_at,
            COUNT(t.id) AS total_tasks,
            SUM(t.status = 'done') AS done_tasks,
            (SELECT MAX(e.created_at) FROM evaluations e WHERE e.plant_id = p.id) AS last_evaluation_at
     FROM plants p
     LEFT JOIN tasks t ON t.plant_id = p.id
     WHERE p.user_id = ?
     GROUP BY p.id
     ORDER BY p.status = 'growing' DESC, p.created_at DESC`,
    [req.user.id]
  );

  // Flow 8: evaluasi disarankan jika tanaman sudah tumbuh >= 7 hari dan
  // evaluasi terakhir lebih dari 7 hari yang lalu (atau belum pernah).
  // AI TIDAK dipanggil otomatis di sini supaya kuota tidak terbuang.
  const today = todayString();
  const dueBefore = addDays(today, -EVALUATION_INTERVAL_DAYS);

  const plants = rows.map((r) => ({
    ...r,
    total_tasks: Number(r.total_tasks) || 0,
    done_tasks: Number(r.done_tasks) || 0,
    evaluation_due:
      r.status === "growing" &&
      r.start_date <= dueBefore &&
      (!r.last_evaluation_at || r.last_evaluation_at.slice(0, 10) <= dueBefore),
  }));

  return ok(res, { plants });
}

// ---------------------------------------------------------------------------
// POST /api/plants 🔒 — simpan tanaman + care journey yang sudah dikonfirmasi (Flow 6)
// body: { plant_name, plant_type, nickname?, planting_location, start_date,
//         risk_acknowledged, journey: { plant_name, plant_type, phases: [...] } }
// ---------------------------------------------------------------------------
export async function createPlant(req, res) {
  const body = req.body ?? {};
  const plantName = String(body.plant_name ?? "").trim().slice(0, 100);
  const nickname = String(body.nickname ?? "").trim().slice(0, 100) || null;
  const plantingLocation = String(body.planting_location ?? "").trim().slice(0, 255);
  const today = todayString();
  const startDate = body.start_date || today;

  const fieldErrors = {};
  if (!plantName) fieldErrors.plant_name = "Nama tanaman wajib diisi.";
  if (!plantingLocation) fieldErrors.planting_location = "Lokasi tanam wajib diisi.";
  if (!isValidDateString(startDate)) {
    fieldErrors.start_date = "Tanggal mulai tidak valid.";
  } else if (startDate < addDays(today, -7) || startDate > addDays(today, 30)) {
    fieldErrors.start_date = "Tanggal mulai paling lambat 7 hari lalu dan paling jauh 30 hari ke depan.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Periksa kembali data tanaman.", fieldErrors);
  }

  // Journey dari frontend TIDAK dipercaya begitu saja: divalidasi ulang
  const check = validateCareJourney(body.journey);
  if (!check.ok) {
    throw new AppError(400, "VALIDATION_ERROR", "Jadwal perawatan tidak valid. Buat ulang jadwalnya.");
  }
  const journey = check.value;
  const plantType = PLANT_TYPES.includes(body.plant_type) ? body.plant_type : journey.plant_type;
  journey.plant_type = plantType;
  journey.is_fallback = Boolean(body.journey?.is_fallback);

  const tasks = buildTasksFromJourney(journey, startDate);
  if (tasks.length === 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Jadwal perawatan tidak menghasilkan tugas.");
  }

  // Transaksi: tanaman dan semua tugasnya tersimpan bersama, atau tidak sama sekali
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO plants (user_id, plant_name, plant_type, nickname, planting_location,
                           risk_acknowledged, care_journey_json, start_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        plantName,
        plantType,
        nickname,
        plantingLocation,
        Boolean(body.risk_acknowledged),
        JSON.stringify(journey),
        startDate,
      ]
    );
    const plantId = result.insertId;

    // Bulk insert: satu query untuk semua tugas (perhatikan tanda kurung siku ganda)
    const values = tasks.map((t) => [plantId, t.title, t.description, t.phase, t.due_date]);
    await conn.query("INSERT INTO tasks (plant_id, title, description, phase, due_date) VALUES ?", [
      values,
    ]);

    await conn.commit();
    return ok(res, { plant: { id: plantId }, task_count: tasks.length }, 201);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// ---------------------------------------------------------------------------
// GET /api/plants/:id 🔒 — detail tanaman + tugas + jurnal + evaluasi
// ---------------------------------------------------------------------------
export async function getPlant(req, res) {
  const plantId = parsePlantId(req.params.id);
  const plant = await getOwnedPlantOrThrow(plantId, req.user.id);

  const [[tasks], [journal], [evaluations]] = await Promise.all([
    pool.query(
      `SELECT id, title, description, phase, due_date, status, completed_at
       FROM tasks WHERE plant_id = ? ORDER BY due_date, id`,
      [plantId]
    ),
    pool.query(
      `SELECT id, note, photo_path, has_problem, ai_advice, created_at
       FROM journal_entries WHERE plant_id = ? ORDER BY created_at DESC, id DESC`,
      [plantId]
    ),
    pool.query(
      `SELECT id, summary, suggested_changes_json, accepted, created_at
       FROM evaluations WHERE plant_id = ? ORDER BY created_at DESC, id DESC`,
      [plantId]
    ),
  ]);

  return ok(res, {
    plant,
    today: todayString(),
    tasks,
    journal: journal.map(formatJournalRow),
    evaluations: evaluations.map((e) => ({
      id: e.id,
      summary: e.summary,
      suggested_changes: parseJson(e.suggested_changes_json, []),
      accepted: e.accepted === null ? null : Boolean(e.accepted),
      created_at: e.created_at,
    })),
  });
}

export function formatJournalRow(row) {
  return {
    id: row.id,
    note: row.note,
    photo_path: row.photo_path,
    has_problem: Boolean(row.has_problem),
    ai_advice: parseJson(row.ai_advice, null),
    created_at: row.created_at,
  };
}

// ---------------------------------------------------------------------------
// PATCH /api/plants/:id/status 🔒 — body: { status: "completed" | "failed" }
// Flow 8: tandai selesai/gagal → AI membuat ringkasan pelajaran → arsipkan
// ---------------------------------------------------------------------------
export async function updatePlantStatus(req, res) {
  const plantId = parsePlantId(req.params.id);
  const status = req.body?.status;
  if (!["completed", "failed"].includes(status)) {
    throw new AppError(400, "VALIDATION_ERROR", 'Status harus "completed" atau "failed".');
  }

  const plant = await getOwnedPlantOrThrow(plantId, req.user.id);
  if (plant.status !== "growing") {
    throw new AppError(409, "PLANT_ARCHIVED", "Tanaman ini sudah diarsipkan.");
  }

  const today = todayString();

  // 1. Ubah status dan hapus tugas mendatang yang belum dikerjakan
  await pool.query("UPDATE plants SET status = ? WHERE id = ?", [status, plantId]);
  await pool.query("DELETE FROM tasks WHERE plant_id = ? AND status = 'pending' AND due_date > ?", [
    plantId,
    today,
  ]);

  // 2. Ringkasan pelajaran dari AI. Jika AI gagal, status tetap tersimpan
  //    dan pengguna bisa mencoba lagi lewat POST /api/plants/:id/lesson.
  const { lesson, aiError } = await generateLesson(plant, status, req.user.id);

  return ok(res, { id: plantId, status, lesson, ai_error: aiError });
}

// POST /api/plants/:id/lesson 🔒 — buat ulang ringkasan pelajaran (jika sebelumnya gagal)
export async function regenerateLesson(req, res) {
  const plantId = parsePlantId(req.params.id);
  const plant = await getOwnedPlantOrThrow(plantId, req.user.id);
  if (plant.status === "growing") {
    throw new AppError(409, "PLANT_STILL_GROWING", "Ringkasan pelajaran dibuat setelah tanaman diarsipkan.");
  }
  const { lesson, aiError } = await generateLesson(plant, plant.status, req.user.id);
  if (aiError) throw new AppError(503, aiError.code, aiError.message);
  return ok(res, { lesson });
}

async function generateLesson(plant, status, userId) {
  try {
    const profile = await getProfileOrThrow(userId);
    const taskStats = await getTaskStats(plant.id, {
      sinceDate: plant.start_date,
      untilDate: todayString(),
    });
    const journal = await getJournalForPrompt(plant.id, { limit: 15 });
    const prompt = buildLessonPrompt({ profile, plant, outcome: status, taskStats, journal });
    const { data } = await askLLM({ ...prompt, validate: validateLesson });
    await pool.query("UPDATE plants SET lesson_summary = ? WHERE id = ?", [
      JSON.stringify(data),
      plant.id,
    ]);
    return { lesson: data, aiError: null };
  } catch (err) {
    console.warn("Ringkasan pelajaran gagal:", err.message);
    return {
      lesson: null,
      aiError: { code: err.code || "AI_UNAVAILABLE", message: err.message || "AI sedang tidak tersedia." },
    };
  }
}

// ---------------------------------------------------------------------------
// POST /api/plants/:id/evaluations/:evaluationId/decision 🔒 — body: { accept: true|false }
// Flow 8: terima usulan → perbarui tugas mendatang dengan frekuensi baru
// ---------------------------------------------------------------------------
export async function decideEvaluation(req, res) {
  const plantId = parsePlantId(req.params.id);
  const evaluationId = Number(req.params.evaluationId);
  const accept = req.body?.accept === true;
  await getOwnedPlantOrThrow(plantId, req.user.id);

  const [rows] = await pool.query(
    "SELECT id, suggested_changes_json, accepted FROM evaluations WHERE id = ? AND plant_id = ?",
    [evaluationId, plantId]
  );
  const evaluation = rows[0];
  if (!evaluation) throw new AppError(404, "EVALUATION_NOT_FOUND", "Evaluasi tidak ditemukan.");
  if (evaluation.accepted !== null) {
    throw new AppError(409, "EVALUATION_DECIDED", "Usulan ini sudah diputuskan sebelumnya.");
  }

  let updatedTasks = 0;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    if (accept) {
      const today = todayString();
      for (const change of parseJson(evaluation.suggested_changes_json, [])) {
        updatedTasks += await rescheduleTask(conn, plantId, change, today);
      }
    }

    await conn.query("UPDATE evaluations SET accepted = ? WHERE id = ?", [accept, evaluationId]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return ok(res, { id: evaluationId, accepted: accept, updated_tasks: updatedTasks });
}

// Mengganti tugas mendatang (setelah hari ini) dengan judul tertentu
// menjadi jadwal baru sesuai new_frequency_days, sampai tanggal tugas terakhir yang lama.
async function rescheduleTask(conn, plantId, change, today) {
  const [future] = await conn.query(
    `SELECT description, phase, MAX(due_date) AS last_date
     FROM tasks
     WHERE plant_id = ? AND title = ? AND status = 'pending' AND due_date > ?
     GROUP BY description, phase
     ORDER BY last_date DESC
     LIMIT 1`,
    [plantId, change.task_title, today]
  );
  if (future.length === 0) return 0;

  const { description, phase, last_date: lastDate } = future[0];
  await conn.query(
    "DELETE FROM tasks WHERE plant_id = ? AND title = ? AND status = 'pending' AND due_date > ?",
    [plantId, change.task_title, today]
  );

  const values = [];
  for (
    let date = addDays(today, change.new_frequency_days);
    date <= lastDate && values.length < SCHEDULE_LIMITS.maxTasks;
    date = addDays(date, change.new_frequency_days)
  ) {
    values.push([plantId, change.task_title, description, phase, date]);
  }
  if (values.length > 0) {
    await conn.query("INSERT INTO tasks (plant_id, title, description, phase, due_date) VALUES ?", [
      values,
    ]);
  }
  return values.length;
}

// ---------------------------------------------------------------------------
// DELETE /api/plants/:id 🔒 — hapus tanaman beserta tugas, jurnal, dan evaluasinya
// ---------------------------------------------------------------------------
export async function deletePlant(req, res) {
  const plantId = parsePlantId(req.params.id);
  await getOwnedPlantOrThrow(plantId, req.user.id);
  const [photos] = await pool.query(
    "SELECT photo_path FROM journal_entries WHERE plant_id = ? AND photo_path IS NOT NULL",
    [plantId]
  );
  await pool.query("DELETE FROM plants WHERE id = ? AND user_id = ?", [plantId, req.user.id]);
  await deletePhotoFiles(photos.map((r) => r.photo_path));
  return ok(res, { id: plantId, deleted: true });
}
