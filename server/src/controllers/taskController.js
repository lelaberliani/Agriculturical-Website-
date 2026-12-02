// ✅ SELESAI — tracking tugas harian (Flow 7).

import { pool } from "../db/index.js";
import { ok, AppError } from "../utils/response.js";
import { todayString } from "../utils/date.js";
import { TASK_STATUSES } from "../utils/constants.js";

// ---------------------------------------------------------------------------
// GET /api/tasks/today 🔒
// Mengembalikan:
//   today   = SEMUA tugas hari ini (pending, done, skipped) → supaya centang bisa dibatalkan
//   overdue = tugas sebelum hari ini yang masih pending
// Hanya untuk tanaman yang masih tumbuh dan milik pengguna ini.
// ---------------------------------------------------------------------------
export async function getTodayTasks(req, res) {
  // Pakai todayString() (WITA) dari JavaScript, BUKAN CURDATE() di SQL,
  // supaya hasilnya sama di laptop siapa pun.
  const today = todayString();

  const [rows] = await pool.query(
    `SELECT t.id, t.title, t.description, t.phase, t.due_date, t.status,
            p.id AS plant_id, p.plant_name, p.nickname
     FROM tasks t
     JOIN plants p ON p.id = t.plant_id
     WHERE p.user_id = ? AND p.status = 'growing'
       AND (t.due_date = ? OR (t.due_date < ? AND t.status = 'pending'))
     ORDER BY t.due_date, p.id, t.id`,
    [req.user.id, today, today]
  );

  // Perbandingan teks "YYYY-MM-DD" aman karena urutannya sama dengan urutan tanggal
  const overdue = rows.filter((t) => t.due_date < today);
  const todayTasks = rows.filter((t) => t.due_date === today);

  return ok(res, { date: today, today: todayTasks, overdue });
}

// ---------------------------------------------------------------------------
// PATCH /api/tasks/:id 🔒 — body: { status: "done" | "skipped" | "pending" }
// ("pending" dipakai untuk membatalkan centang)
// ---------------------------------------------------------------------------
export async function updateTask(req, res) {
  const taskId = Number(req.params.id);
  const status = req.body?.status;

  if (!Number.isInteger(taskId) || taskId <= 0) {
    throw new AppError(400, "VALIDATION_ERROR", "ID tugas tidak valid.");
  }
  if (!TASK_STATUSES.includes(status)) {
    throw new AppError(400, "VALIDATION_ERROR", 'Status harus "done", "skipped", atau "pending".');
  }

  // Update hanya jika tugas itu milik pengguna ini dan tanamannya masih tumbuh (JOIN ke plants)
  const [result] = await pool.query(
    `UPDATE tasks t JOIN plants p ON p.id = t.plant_id
     SET t.status = ?, t.completed_at = IF(? = 'done', NOW(), NULL)
     WHERE t.id = ? AND p.user_id = ? AND p.status = 'growing'`,
    [status, status, taskId, req.user.id]
  );

  if (result.affectedRows === 0) {
    throw new AppError(404, "TASK_NOT_FOUND", "Tugas tidak ditemukan atau tanamannya sudah diarsipkan.");
  }

  return ok(res, { id: taskId, status });
}
