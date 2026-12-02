// ✅ SELESAI — contoh fitur lengkap (route → controller → database → respons).
// Pelajari file ini sebagai pola untuk controller lain.

import bcrypt from "bcryptjs";
import { pool } from "../db/index.js";
import { signToken } from "../middleware/authMiddleware.js";
import { ok, AppError } from "../utils/response.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function hasGardenProfile(userId) {
  const [rows] = await pool.query("SELECT id FROM garden_profiles WHERE user_id = ?", [userId]);
  return rows.length > 0;
}

// POST /api/auth/register  body: { name, email, password }
export async function register(req, res) {
  const name = String(req.body?.name ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  // Validasi input
  const fieldErrors = {};
  if (name.length < 2) fieldErrors.name = "Nama minimal 2 karakter.";
  if (!EMAIL_PATTERN.test(email)) fieldErrors.email = "Format email tidak valid.";
  if (password.length < 8) fieldErrors.password = "Password minimal 8 karakter.";
  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Periksa kembali data yang diisi.", fieldErrors);
  }

  // Cek email sudah terdaftar
  const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length > 0) {
    throw new AppError(409, "EMAIL_TAKEN", "Email sudah terdaftar. Silakan login.", {
      email: "Email sudah terdaftar.",
    });
  }

  // Simpan password dalam bentuk hash, JANGAN simpan password asli
  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    [name, email, passwordHash]
  );

  const user = { id: result.insertId, name, email };
  return ok(res, { token: signToken(user), user: { ...user, hasProfile: false } }, 201);
}

// POST /api/auth/login  body: { email, password }
export async function login(req, res) {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!email || !password) {
    throw new AppError(400, "VALIDATION_ERROR", "Email dan password wajib diisi.");
  }

  const [rows] = await pool.query(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [email]
  );
  const found = rows[0];

  // Pesan dibuat sama untuk "email tidak ada" dan "password salah",
  // supaya orang lain tidak bisa menebak email mana yang terdaftar.
  const passwordMatches = found ? await bcrypt.compare(password, found.password_hash) : false;
  if (!passwordMatches) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Email atau password salah.");
  }

  const user = { id: found.id, name: found.name, email: found.email };
  return ok(res, {
    token: signToken(user),
    user: { ...user, hasProfile: await hasGardenProfile(user.id) },
  });
}

// GET /api/auth/me 🔒 — dipakai frontend untuk memulihkan sesi saat halaman di-refresh
export async function me(req, res) {
  const [rows] = await pool.query("SELECT id, name, email FROM users WHERE id = ?", [req.user.id]);
  if (rows.length === 0) {
    throw new AppError(401, "TOKEN_INVALID", "Akun tidak ditemukan. Silakan login ulang.");
  }
  return ok(res, { user: { ...rows[0], hasProfile: await hasGardenProfile(req.user.id) } });
}
