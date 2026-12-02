// Format tanggal untuk tampilan berbahasa Indonesia.
// Input selalu teks "YYYY-MM-DD" atau "YYYY-MM-DD HH:MM:SS" dari backend.

function toDate(value) {
  if (!value) return null;
  const [datePart, timePart = "00:00:00"] = String(value).split(" ");
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0);
}

// "2026-11-28" → "Sab, 28 Nov 2026"
export function formatDate(value, { withYear = true, withWeekday = true } = {}) {
  const date = toDate(value);
  if (!date) return "-";
  return date.toLocaleDateString("id-ID", {
    weekday: withWeekday ? "short" : undefined,
    day: "numeric",
    month: "short",
    year: withYear ? "numeric" : undefined,
  });
}

// "2026-11-28 15:03:44" → "28 Nov 2026, 15.03"
// Catatan: created_at dari MySQL memakai jam server (laptop sendiri), jadi tidak perlu dikonversi.
export function formatDateTime(value) {
  const date = toDate(value);
  if (!date) return "-";
  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Hari ke berapa sejak tanggal mulai (hari pertama = 1)
export function dayNumber(startDate, today) {
  const start = toDate(startDate);
  const now = toDate(today);
  if (!start || !now) return null;
  return Math.floor((now - start) / 86400000) + 1;
}

// "Setiap hari", "Setiap 3 hari", "Sekali"
export function frequencyLabel(days) {
  if (!days) return "Sekali di awal fase";
  if (days === 1) return "Setiap hari";
  if (days === 7) return "Seminggu sekali";
  if (days === 14) return "Dua minggu sekali";
  return `Setiap ${days} hari`;
}

export function todayLocalString() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
