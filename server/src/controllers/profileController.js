// ✅ SELESAI — profil berkebun (Flow 2, bagian onboarding).
// Pola yang sama dengan authController.js: ambil input → validasi → query → ok(res, data).

import { pool } from "../db/index.js";
import { ok, AppError } from "../utils/response.js";
import { getProfileByUserId } from "../services/profileService.js";
import {
  LAND_TYPES,
  SUNLIGHT_LEVELS,
  FREE_TIME_OPTIONS,
  EXPERIENCE_LEVELS,
  BUDGET_OPTIONS,
} from "../utils/constants.js";

// GET /api/profile 🔒
// ✅ Sudah jadi, karena hanya memanggil fungsi bantu.
export async function getProfile(req, res) {
  const profile = await getProfileByUserId(req.user.id);
  return ok(res, { profile }); // profile = null jika belum diisi
}

// PUT /api/profile 🔒
// body: { location, land_type, sunlight, free_time, experience_level, budget }
export async function upsertProfile(req, res) {
  // 1. Ambil data dari body request.
  //    "?? ''" artinya: jika nilainya undefined/null, pakai string kosong.
  const location = String(req.body?.location ?? "").trim();
  const { land_type, sunlight, free_time, experience_level, budget } = req.body ?? {};

  // 2. Validasi. Semua error dikumpulkan dulu lalu dilempar sekaligus,
  //    supaya frontend bisa menandai semua field yang salah dalam satu kali kirim (Flow 2).
  const fieldErrors = {};
  if (!location) fieldErrors.location = "Lokasi wajib diisi.";
  else if (location.length > 255) fieldErrors.location = "Lokasi maksimal 255 karakter.";
  if (!LAND_TYPES.includes(land_type)) fieldErrors.land_type = "Pilih jenis lahan.";
  if (!SUNLIGHT_LEVELS.includes(sunlight)) fieldErrors.sunlight = "Pilih paparan matahari.";
  if (!FREE_TIME_OPTIONS.includes(free_time)) fieldErrors.free_time = "Pilih waktu luang.";
  if (!EXPERIENCE_LEVELS.includes(experience_level)) {
    fieldErrors.experience_level = "Pilih pengalaman berkebun.";
  }
  if (!BUDGET_OPTIONS.includes(budget)) fieldErrors.budget = "Pilih budget awal.";

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Lengkapi profil berkebun.", fieldErrors);
  }

  // 3. Simpan. Karena kolom user_id bersifat UNIQUE, query ini otomatis:
  //    - INSERT jika pengguna belum punya profil
  //    - UPDATE jika profilnya sudah ada
  //    user_id diambil dari token login (req.user.id), BUKAN dari body,
  //    supaya pengguna tidak bisa mengubah profil milik orang lain.
  await pool.query(
    `INSERT INTO garden_profiles
       (user_id, location, land_type, sunlight, free_time, experience_level, budget)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       location = VALUES(location), land_type = VALUES(land_type), sunlight = VALUES(sunlight),
       free_time = VALUES(free_time), experience_level = VALUES(experience_level),
       budget = VALUES(budget)`,
    [req.user.id, location, land_type, sunlight, free_time, experience_level, budget]
  );

  // 4. Ambil ulang dari database supaya data yang dikirim pasti sama dengan yang tersimpan.
  const profile = await getProfileByUserId(req.user.id);
  return ok(res, { profile });
}
