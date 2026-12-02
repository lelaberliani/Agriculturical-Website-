// Semua tanggal tugas disimpan sebagai teks "YYYY-MM-DD" (tipe DATE di MySQL).
// Hari ini dihitung di zona waktu aplikasi (WITA), BUKAN zona waktu server/UTC,
// supaya "tugas hari ini" tidak bergeser satu hari setelah jam 00.00–08.00 WITA.

// Sengaja tidak memakai config.js supaya file ini bisa dipakai di skrip tes tanpa .env.
const DEFAULT_TIMEZONE = process.env.APP_TIMEZONE || "Asia/Makassar";

// Contoh: todayString() -> "2026-11-11"
export function todayString(timeZone = DEFAULT_TIMEZONE) {
  // Locale "en-CA" menghasilkan format YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Contoh: addDays("2026-11-30", 2) -> "2026-12-02"
// Dihitung dengan UTC murni supaya tidak terpengaruh zona waktu.
export function addDays(dateString, days) {
  const [y, m, d] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

export function isValidDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
