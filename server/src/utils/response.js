// Format respons standar (lihat README bagian 9):
//   Berhasil: { success: true, data: {...} }
//   Gagal:    { success: false, error: { code, message } }

export function ok(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}

// Error yang "disengaja" dan aman ditampilkan ke pengguna.
// Lempar dengan: throw new AppError(400, "VALIDATION_ERROR", "Email wajib diisi.")
// errorHandler.js yang akan mengubahnya menjadi respons JSON.
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
