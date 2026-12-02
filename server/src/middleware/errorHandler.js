// Penangkap error terakhir. Semua error yang dilempar (throw) di route/controller
// berakhir di sini lalu diubah menjadi format respons standar.
// Express 5 otomatis meneruskan error dari fungsi async, jadi controller
// TIDAK perlu membungkus semuanya dengan try/catch.

import { AppError } from "../utils/response.js";

export function notFoundHandler(req, _res) {
  throw new AppError(404, "NOT_FOUND", `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`);
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  // 1. Error yang sengaja kita lempar
  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      error: { code: err.code, message: err.message, ...(err.details && { details: err.details }) },
    });
  }

  // 2. Body request bukan JSON yang valid
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      error: { code: "INVALID_JSON", message: "Format data yang dikirim tidak valid." },
    });
  }

  // 3. MySQL mati / tidak bisa dihubungi
  if (["ECONNREFUSED", "ER_ACCESS_DENIED_ERROR", "ER_BAD_DB_ERROR"].includes(err.code)) {
    console.error("❌ Database error:", err.code, err.message);
    return res.status(503).json({
      success: false,
      error: { code: "DB_UNAVAILABLE", message: "Database tidak dapat diakses. Cek Laragon/MySQL." },
    });
  }

  // 4. Error tak terduga: catat lengkap di terminal, tapi jangan bocorkan detail ke pengguna
  console.error("❌ Error tak terduga:", err);
  return res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan di server." },
  });
}
