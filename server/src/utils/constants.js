// Nilai-nilai pilihan yang dipakai di database, validasi, prompt AI, dan frontend.
// Kalau mengubah nilai di sini, ubah juga ENUM di db/schema.sql dan README bagian 8.

export const LAND_TYPES = ["balkon", "pekarangan", "pot_dalam_ruangan", "lainnya"];
export const SUNLIGHT_LEVELS = ["penuh", "sebagian", "sedikit"];
export const FREE_TIME_OPTIONS = ["kurang_15_menit", "15_30_menit", "lebih_30_menit"];
export const EXPERIENCE_LEVELS = ["belum_pernah", "pernah_sedikit", "cukup_berpengalaman"];
export const BUDGET_OPTIONS = ["di_bawah_50rb", "50rb_200rb", "di_atas_200rb"];

// Jenis tanaman. "hias" tidak punya masa panen.
export const PLANT_TYPES = ["sayur", "buah", "herbal", "hias", "lainnya"];

// Status tanaman. "completed" dipakai untuk semua jenis:
// sayur/buah/herbal = sudah panen, tanaman hias = perjalanan perawatan selesai.
export const PLANT_STATUSES = ["growing", "completed", "failed"];

export const TASK_STATUSES = ["pending", "done", "skipped"];
export const DIFFICULTIES = ["mudah", "sedang", "sulit"];

// Batas agar care journey tidak menghasilkan ribuan baris tugas.
export const SCHEDULE_LIMITS = {
  maxDays: 120, // jadwal dibuat paling jauh 120 hari ke depan
  maxTasks: 300,
};
