// ✅ SELESAI — fungsi bantu untuk mengambil profil berkebun.
// Dipakai oleh fitur AI (semua prompt butuh data profil) dan profileController.

import { pool } from "../db/index.js";
import { AppError } from "../utils/response.js";

export async function getProfileByUserId(userId) {
  const [rows] = await pool.query(
    `SELECT location, land_type, sunlight, free_time, experience_level, budget, updated_at
     FROM garden_profiles WHERE user_id = ?`,
    [userId]
  );
  return rows[0] || null;
}

// Sama seperti di atas, tetapi melempar error jika profil belum diisi.
export async function getProfileOrThrow(userId) {
  const profile = await getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(400, "PROFILE_REQUIRED", "Isi profil berkebun terlebih dahulu.");
  }
  return profile;
}
