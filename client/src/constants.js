// Pilihan untuk form. "value" HARUS sama dengan server/src/utils/constants.js,
// "label" adalah teks yang dilihat pengguna.

export const LAND_TYPE_OPTIONS = [
  { value: "balkon", label: "Balkon" },
  { value: "pekarangan", label: "Pekarangan / halaman" },
  { value: "pot_dalam_ruangan", label: "Pot di dalam ruangan" },
  { value: "lainnya", label: "Lainnya" },
];

export const SUNLIGHT_OPTIONS = [
  { value: "penuh", label: "Penuh (lebih dari 6 jam)" },
  { value: "sebagian", label: "Sebagian (3–6 jam)" },
  { value: "sedikit", label: "Sedikit (kurang dari 3 jam)" },
];

export const FREE_TIME_OPTIONS = [
  { value: "kurang_15_menit", label: "Kurang dari 15 menit per hari" },
  { value: "15_30_menit", label: "15–30 menit per hari" },
  { value: "lebih_30_menit", label: "Lebih dari 30 menit per hari" },
];

export const EXPERIENCE_OPTIONS = [
  { value: "belum_pernah", label: "Belum pernah berkebun" },
  { value: "pernah_sedikit", label: "Pernah mencoba sedikit" },
  { value: "cukup_berpengalaman", label: "Cukup berpengalaman" },
];

export const BUDGET_OPTIONS = [
  { value: "di_bawah_50rb", label: "Di bawah Rp50.000" },
  { value: "50rb_200rb", label: "Rp50.000–200.000" },
  { value: "di_atas_200rb", label: "Di atas Rp200.000" },
];

// Preferensi untuk rekomendasi (Flow 5). Nilainya teks biasa karena langsung dibaca AI.
export const GOAL_OPTIONS = [
  { value: "konsumsi sendiri (sayur/buah)", label: "🥬 Untuk dimakan" },
  { value: "hiasan dan mempercantik ruangan", label: "🌿 Untuk hiasan" },
  { value: "herbal, bumbu dapur, atau tanaman obat", label: "🌱 Herbal & bumbu" },
];

export const PATIENCE_OPTIONS = [
  { value: "ingin hasil cepat (kurang dari 1 bulan)", label: "Ingin cepat" },
  { value: "bisa menunggu 1–3 bulan", label: "1–3 bulan" },
  { value: "sabar menunggu lebih dari 3 bulan", label: "Lebih dari 3 bulan" },
];

export const CARE_LEVEL_OPTIONS = [
  { value: "perawatan minim", label: "Seminim mungkin" },
  { value: "perawatan sedang", label: "Sedang" },
  { value: "siap merawat dengan telaten", label: "Siap telaten" },
];

export const PLANT_TYPE_LABELS = {
  sayur: "Sayur",
  buah: "Buah",
  herbal: "Herbal",
  hias: "Tanaman hias",
  lainnya: "Lainnya",
};

export const DIFFICULTY_LABELS = { mudah: "Mudah", sedang: "Sedang", sulit: "Sulit" };

export const PLANT_STATUS_LABELS = {
  growing: "Sedang tumbuh",
  completed: "Selesai",
  failed: "Gagal",
};

export const URGENCY_LABELS = { rendah: "Tidak mendesak", sedang: "Perlu perhatian", tinggi: "Segera tangani" };
