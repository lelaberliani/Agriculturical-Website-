// ✅ Upload foto jurnal dengan multer.
// Foto disimpan di folder server/uploads (tidak di-commit ke Git) dan bisa dibuka lewat
// http://localhost:3000/uploads/<nama-file>.

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { AppError } from "../utils/response.js";

const here = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(here, "../../uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const MAX_SIZE_MB = 3;

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  // Nama file acak, supaya tidak bentrok dan nama asli dari pengguna tidak dipakai
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ALLOWED_TYPES[file.mimetype]}`);
  },
});

const multerUpload = multer({
  storage,
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES[file.mimetype]) cb(null, true);
    else cb(new AppError(400, "INVALID_PHOTO", "Foto harus berformat JPG, PNG, atau WEBP."));
  },
}).single("photo");

// Membungkus multer supaya error-nya memakai format respons standar
export function uploadPhoto(req, res, next) {
  multerUpload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof AppError) return next(err);
    if (err.code === "LIMIT_FILE_SIZE") {
      return next(new AppError(400, "PHOTO_TOO_LARGE", `Ukuran foto maksimal ${MAX_SIZE_MB} MB.`));
    }
    return next(new AppError(400, "UPLOAD_FAILED", "Foto gagal diunggah."));
  });
}

// Menghapus file foto dari disk (dipakai saat jurnal atau tanaman dihapus)
export async function deletePhotoFiles(photoPaths) {
  for (const p of photoPaths) {
    if (p) await fsp.unlink(path.join(UPLOAD_DIR, path.basename(p))).catch(() => {});
  }
}
