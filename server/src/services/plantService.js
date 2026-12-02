// ✅ Fungsi bantu untuk tanaman, dipakai oleh plantController, journalController, dan aiController.

import { pool } from "../db/index.js";
import { AppError } from "../utils/response.js";

// mysql2 biasanya sudah mengubah kolom JSON menjadi objek, tetapi pada MariaDB
// (misalnya XAMPP) nilainya bisa berupa teks. Fungsi ini menangani keduanya.
export function parseJson(value, fallback = null) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function parsePlantId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "VALIDATION_ERROR", "ID tanaman tidak valid.");
  }
  return id;
}

// Mengambil tanaman HANYA jika milik pengguna ini. Selalu pakai fungsi ini
// sebelum membaca/mengubah data tanaman, supaya data orang lain tidak bisa diakses.
export async function getOwnedPlantOrThrow(plantId, userId) {
  const [rows] = await pool.query("SELECT * FROM plants WHERE id = ? AND user_id = ?", [
    plantId,
    userId,
  ]);
  if (rows.length === 0) {
    throw new AppError(404, "PLANT_NOT_FOUND", "Tanaman tidak ditemukan.");
  }
  const plant = rows[0];
  plant.care_journey_json = parseJson(plant.care_journey_json, { phases: [] });
  plant.risk_acknowledged = Boolean(plant.risk_acknowledged);
  plant.lesson_summary = parseJson(plant.lesson_summary, plant.lesson_summary);
  return plant;
}

// Ringkasan status tugas sejak tanggal tertentu (untuk evaluasi dan ringkasan pelajaran)
export async function getTaskStats(plantId, { sinceDate, untilDate }) {
  const [rows] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       SUM(status = 'done') AS selesai,
       SUM(status = 'skipped') AS dilewati,
       SUM(status = 'pending') AS terlewat_belum_dikerjakan
     FROM tasks
     WHERE plant_id = ? AND due_date >= ? AND due_date <= ?`,
    [plantId, sinceDate, untilDate]
  );
  const r = rows[0];
  return {
    total: Number(r.total) || 0,
    selesai: Number(r.selesai) || 0,
    dilewati: Number(r.dilewati) || 0,
    terlewat_belum_dikerjakan: Number(r.terlewat_belum_dikerjakan) || 0,
  };
}

// Catatan jurnal untuk dikirim ke AI (dibatasi supaya prompt tidak terlalu panjang)
export async function getJournalForPrompt(plantId, { sinceDateTime = "1970-01-01", limit = 10 } = {}) {
  const [rows] = await pool.query(
    `SELECT DATE(created_at) AS tanggal, note AS catatan, has_problem AS ada_masalah
     FROM journal_entries
     WHERE plant_id = ? AND created_at >= ?
     ORDER BY created_at DESC
     LIMIT ?`,
    [plantId, sinceDateTime, limit]
  );
  return rows.map((r) => ({ ...r, ada_masalah: Boolean(r.ada_masalah) }));
}
