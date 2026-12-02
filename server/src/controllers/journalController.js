// ✅ SELESAI — jurnal tanaman (Flow 7, fitur tambahan).
// Catatan + foto opsional. Jika ditandai "ada masalah", AI memberi saran penanganan.
// Foto hanya disimpan, tidak dianalisis AI (README bagian 14).

import fs from "node:fs/promises";
import path from "node:path";
import { pool } from "../db/index.js";
import { ok, AppError } from "../utils/response.js";
import { getOwnedPlantOrThrow, parsePlantId } from "../services/plantService.js";
import { generateAdviceForEntry } from "./aiController.js";
import { formatJournalRow } from "./plantController.js";
import { UPLOAD_DIR, deletePhotoFiles } from "../middleware/upload.js";

// GET /api/plants/:id/journal 🔒
export async function listJournal(req, res) {
  const plantId = parsePlantId(req.params.id);
  await getOwnedPlantOrThrow(plantId, req.user.id);
  const [rows] = await pool.query(
    `SELECT id, note, photo_path, has_problem, ai_advice, created_at
     FROM journal_entries WHERE plant_id = ? ORDER BY created_at DESC, id DESC`,
    [plantId]
  );
  return ok(res, { journal: rows.map(formatJournalRow) });
}

// POST /api/plants/:id/journal 🔒 — multipart/form-data: note, has_problem ("true"/"false"), photo (opsional)
export async function createJournal(req, res) {
  const plantId = parsePlantId(req.params.id);
  // Simpan path foto relatif, contoh: "uploads/1732...-ab12.jpg"
  const photoPath = req.file ? `uploads/${req.file.filename}` : null;

  try {
    const plant = await getOwnedPlantOrThrow(plantId, req.user.id);
    if (plant.status !== "growing") {
      throw new AppError(409, "PLANT_ARCHIVED", "Jurnal hanya untuk tanaman yang masih tumbuh.");
    }

    const note = String(req.body?.note ?? "").trim().slice(0, 2000);
    const hasProblem = req.body?.has_problem === "true" || req.body?.has_problem === true;
    if (!note) {
      throw new AppError(400, "VALIDATION_ERROR", "Catatan wajib diisi.", { note: "Catatan wajib diisi." });
    }

    const [result] = await pool.query(
      "INSERT INTO journal_entries (plant_id, note, photo_path, has_problem) VALUES (?, ?, ?, ?)",
      [plantId, note, photoPath, hasProblem]
    );
    const entry = { id: result.insertId, plant_id: plantId, note };

    // Jurnal sudah tersimpan. Jika ada masalah, minta saran AI.
    // Jika AI gagal, jurnal TIDAK dibatalkan; pengguna bisa klik "Minta saran lagi".
    let aiError = null;
    if (hasProblem) {
      try {
        await generateAdviceForEntry(entry, req.user.id);
      } catch (err) {
        aiError = { code: err.code || "AI_UNAVAILABLE", message: err.message };
      }
    }

    const [rows] = await pool.query(
      `SELECT id, note, photo_path, has_problem, ai_advice, created_at
       FROM journal_entries WHERE id = ?`,
      [entry.id]
    );
    return ok(res, { entry: formatJournalRow(rows[0]), ai_error: aiError }, 201);
  } catch (err) {
    // Gagal menyimpan → hapus foto yang sudah terlanjur diunggah
    if (req.file) await fs.unlink(path.join(UPLOAD_DIR, req.file.filename)).catch(() => {});
    throw err;
  }
}

// DELETE /api/plants/:id/journal/:journalId 🔒
export async function deleteJournal(req, res) {
  const plantId = parsePlantId(req.params.id);
  const journalId = Number(req.params.journalId);
  await getOwnedPlantOrThrow(plantId, req.user.id);

  const [rows] = await pool.query(
    "SELECT photo_path FROM journal_entries WHERE id = ? AND plant_id = ?",
    [journalId, plantId]
  );
  if (rows.length === 0) throw new AppError(404, "JOURNAL_NOT_FOUND", "Catatan jurnal tidak ditemukan.");

  await pool.query("DELETE FROM journal_entries WHERE id = ?", [journalId]);
  await deletePhotoFiles(rows.map((r) => r.photo_path));
  return ok(res, { id: journalId, deleted: true });
}
