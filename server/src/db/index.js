// Connection pool MySQL. Dipakai di seluruh backend dengan:
//   import { pool } from "../db/index.js";
//   const [rows] = await pool.query("SELECT ... WHERE id = ?", [id]);
// SELALU pakai placeholder ? untuk input pengguna (mencegah SQL injection).

import mysql from "mysql2/promise";
import { config } from "../config.js";

export const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  // Kolom DATE/DATETIME dikembalikan sebagai teks ("2026-11-11"),
  // bukan objek Date JavaScript, supaya tidak bergeser karena zona waktu.
  dateStrings: true,
  charset: "utf8mb4",
});

// Dipanggil sekali saat server menyala untuk memastikan database bisa diakses.
export async function checkDatabaseConnection() {
  const [rows] = await pool.query("SELECT 1 AS ok");
  return rows[0].ok === 1;
}
