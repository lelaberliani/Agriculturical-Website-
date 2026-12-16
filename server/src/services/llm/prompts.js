// SEMUA prompt AI ada di file ini (aturan README bagian 10).
// Setiap fungsi mengembalikan { system, user, schema } yang langsung bisa dikirim ke askLLM().
//
// Prinsip:
//   1. Data pengguna dikirim sebagai JSON terstruktur, bukan kalimat panjang.
//   2. Bentuk jawaban dipaksa lewat schema (lihat schemas.js).
//   3. Jawaban dalam Bahasa Indonesia yang ramah pemula.
// Catat perubahan prompt yang signifikan di README bagian 14.

import {
  ADVICE_SCHEMA,
  CARE_JOURNEY_SCHEMA,
  CHECK_PLANT_SCHEMA,
  EVALUATE_SCHEMA,
  LESSON_SCHEMA,
  RECOMMEND_SCHEMA,
} from "./schemas.js";
import { SCHEDULE_LIMITS } from "../../utils/constants.js";

// Aturan umum untuk semua fitur. Beberapa aturan berasal dari hasil tes model
// (misalnya nama tanaman karangan dan awalan "Tanaman ...").
const BASE_SYSTEM = `Kamu adalah asisten berkebun untuk pemula di Indonesia.
Aturan:
- Jawab dalam Bahasa Indonesia yang sederhana dan ramah untuk pemula.
- Gunakan nama tanaman yang umum dikenal di Indonesia, tanpa awalan "Tanaman" (tulis "Kangkung", bukan "Tanaman Kangkung").
- Jangan mengarang nama tanaman. Jika ragu sebuah nama itu tanaman sungguhan, anggap tidak dikenali.
- Jujur soal kebutuhan cahaya, air, dan iklim. Jangan menyebut tanaman cocok jika kondisinya kurang ideal.
- Simpulkan iklim dari teks lokasi pengguna (misalnya dataran rendah tropis = panas dan lembap).
- plant_type: "sayur", "buah", "herbal" (termasuk bumbu dapur dan tanaman obat), "hias", atau "lainnya".
- Jawab hanya dengan JSON sesuai skema yang diminta.`;

// Mengubah data profil dari database menjadi objek ringkas untuk prompt
export function profileForPrompt(profile, plantingLocation) {
  return {
    lokasi: profile.location,
    lokasi_tanam: plantingLocation || profile.location,
    jenis_lahan: profile.land_type,
    paparan_matahari: profile.sunlight,
    waktu_luang_per_hari: profile.free_time,
    pengalaman: profile.experience_level,
    budget: profile.budget,
  };
}

// ---------------------------------------------------------------------------
// Flow 4: kenali nama tanaman dan cek kecocokan
// ---------------------------------------------------------------------------
export function buildCheckPlantPrompt({ profile, plantingLocation, plantName }) {
  const data = {
    kondisi_pengguna: profileForPrompt(profile, plantingLocation),
    tanaman_yang_diinginkan: plantName,
  };

  return {
    system: BASE_SYSTEM,
    schema: CHECK_PLANT_SCHEMA,
    user: `Pengguna ingin menanam tanaman berikut. Data:
${JSON.stringify(data, null, 2)}

Tugas:
1. recognized: true jika nama tersebut adalah tanaman sungguhan (boleh salah ketik ringan atau nama daerah).
2. normalized_name: nama umum tanaman yang benar. Kosongkan ("") jika tidak dikenali.
3. suitable: apakah tanaman ini realistis untuk dirawat pemula dengan kondisi pengguna di atas.
4. reason: 1–2 kalimat alasan. Jika tidak dikenali, minta pengguna memperjelas nama tanaman.
5. alternatives: jika suitable = false, beri tepat 3 alternatif yang lebih cocok. Jika suitable = true, kosongkan ([]).`,
  };
}

// ---------------------------------------------------------------------------
// Flow 5: rekomendasi 3 tanaman
// ---------------------------------------------------------------------------
export function buildRecommendPrompt({ profile, plantingLocation, preferences, rejected = [] }) {
  const data = {
    kondisi_pengguna: profileForPrompt(profile, plantingLocation),
    preferensi: {
      tujuan_menanam: preferences.goal,
      kesabaran_menunggu: preferences.patience,
      tingkat_perawatan: preferences.care_level,
    },
    tanaman_yang_sudah_ditolak: rejected,
  };

  return {
    system: BASE_SYSTEM,
    schema: RECOMMEND_SCHEMA,
    user: `Rekomendasikan tepat 3 tanaman untuk pengguna ini. Data:
${JSON.stringify(data, null, 2)}

Ketentuan:
- Jangan merekomendasikan tanaman yang ada di "tanaman_yang_sudah_ditolak".
- Sesuaikan dengan tujuan menanam (konsumsi, hiasan, atau herbal) dan paparan matahari.
- difficulty: "mudah", "sedang", atau "sulit".
- harvest_time: perkiraan waktu panen (misalnya "3–4 minggu"). Untuk tanaman hias isi "" (string kosong).
- estimated_cost: perkiraan biaya awal dalam Rupiah (misalnya "Rp20.000–50.000").
- reason: 1–2 kalimat, sebutkan kenapa cocok dengan kondisi pengguna.`,
  };
}

// ---------------------------------------------------------------------------
// Flow 6: care journey
// ---------------------------------------------------------------------------
export function buildCareJourneyPrompt({
  profile,
  plantingLocation,
  plantName,
  plantType,
  riskNote,
  revisionNote,
}) {
  const data = {
    kondisi_pengguna: profileForPrompt(profile, plantingLocation),
    tanaman: { nama: plantName, jenis: plantType || "belum diketahui" },
    catatan_risiko: riskNote || null,
    permintaan_perubahan_dari_pengguna: revisionNote || null,
  };

  return {
    system: BASE_SYSTEM,
    schema: CARE_JOURNEY_SCHEMA,
    user: `Buat care journey (jadwal perawatan) untuk tanaman ini. Data:
${JSON.stringify(data, null, 2)}

Struktur:
- Bagi menjadi 2–5 fase berurutan yang realistis sesuai tahap hidup tanaman
  (misalnya Persiapan, Perkecambahan, Bibit, Pertumbuhan, Panen).
- Untuk tanaman hias, fase terakhir adalah "Perawatan rutin" tanpa panen.
- duration_days tiap fase minimal 1. Total semua fase paling lama ${SCHEDULE_LIMITS.maxDays} hari.
- Tiap fase berisi 1–4 tugas.

Waktu tiap tugas (PENTING):
- Hari dalam fase dihitung dari 0. Hari 0 = hari pertama fase.
- start_day = hari ke berapa dalam fase tugas itu PERTAMA KALI dilakukan.
  Nilainya antara 0 dan duration_days - 1.
- frequency_days = setiap berapa hari tugas diulang setelah start_day
  (1 = setiap hari, 7 = seminggu sekali).
  Isi 0 untuk tugas yang hanya dilakukan SEKALI, tepat pada hari start_day.
- Tugas sekali boleh berada di tengah atau akhir fase. Contoh: "Pindahkan bibit ke pot"
  di akhir fase bibit, atau "Panen" di akhir fase panen. Jangan menaruh semua tugas di hari 0.
- Tugas yang baru relevan nanti harus punya start_day yang sesuai.
  Contoh: pemupukan baru dimulai setelah tanaman tumbuh, bukan di hari penyemaian.

Konsistensi nama:
- Nama dan deskripsi tugas harus sesuai kondisi tanaman pada hari tugas itu dilakukan.
  Sebelum biji berkecambah sebut "benih", setelah tumbuh sebut "bibit" atau "tanaman muda".
  Jangan menyebut "bibit" pada tugas yang dilakukan di hari yang sama dengan penyemaian benih.

Beban kerja:
- Sesuaikan jumlah tugas dengan waktu luang pengguna. Jangan membebani pemula.
- Jumlah seluruh kemunculan tugas (setelah diulang sesuai frequency_days) tidak boleh
  melebihi ${SCHEDULE_LIMITS.maxTasks}.

Format:
- title tugas singkat (maksimal 6 kata). description 1 kalimat praktis.
- tips: 1–3 tips singkat per fase.
- Jika ada catatan_risiko, tambahkan tugas atau tips untuk mengurangi risiko tersebut.
- Jika ada permintaan_perubahan_dari_pengguna, ikuti permintaan itu.`,
  };
}

// ---------------------------------------------------------------------------
// Flow 7 (fitur tambahan): saran penanganan masalah dari catatan jurnal
// ---------------------------------------------------------------------------
function plantForPrompt(plant) {
  return {
    nama: plant.plant_name,
    jenis: plant.plant_type,
    lokasi_tanam: plant.planting_location,
    mulai_ditanam: plant.start_date,
  };
}

export function buildAdvicePrompt({ profile, plant, note, recentNotes = [] }) {
  const data = {
    kondisi_pengguna: profileForPrompt(profile, plant.planting_location),
    tanaman: plantForPrompt(plant),
    catatan_masalah_hari_ini: note,
    catatan_jurnal_sebelumnya: recentNotes,
  };

  return {
    system: BASE_SYSTEM,
    schema: ADVICE_SCHEMA,
    user: `Pengguna melaporkan masalah pada tanamannya. Data:
${JSON.stringify(data, null, 2)}

Tugas:
- possible_causes: 1–3 kemungkinan penyebab, urut dari yang paling mungkin.
- advice: 2–4 langkah penanganan praktis yang bisa dilakukan pemula dengan bahan sederhana.
- urgency: "rendah", "sedang", atau "tinggi" (tinggi = tanaman bisa mati dalam beberapa hari jika dibiarkan).
- Jangan menyarankan pestisida kimia keras. Utamakan cara alami atau organik.
- Jika catatan tidak cukup jelas, sarankan hal yang perlu diperiksa pengguna.`,
  };
}

// ---------------------------------------------------------------------------
// Flow 8 (fitur tambahan): evaluasi progres dan usulan perubahan jadwal
// ---------------------------------------------------------------------------
export function buildEvaluatePrompt({ profile, plant, taskStats, taskTitles, journal }) {
  const data = {
    kondisi_pengguna: profileForPrompt(profile, plant.planting_location),
    tanaman: plantForPrompt(plant),
    statistik_tugas_sejak_evaluasi_terakhir: taskStats,
    judul_tugas_yang_masih_berjalan: taskTitles,
    catatan_jurnal_sejak_evaluasi_terakhir: journal,
  };

  return {
    system: BASE_SYSTEM,
    schema: EVALUATE_SCHEMA,
    user: `Evaluasi perkembangan tanaman pengguna. Data:
${JSON.stringify(data, null, 2)}

Tugas:
- summary: 2–3 kalimat ringkasan progres yang menyemangati tetapi jujur
  (sebutkan berapa tugas selesai, dilewati, dan masalah dari jurnal jika ada).
- suggested_changes: usulan perubahan frekuensi tugas. Maksimal 3 usulan.
  task_title HARUS persis sama dengan salah satu "judul_tugas_yang_masih_berjalan".
  new_frequency_days minimal 1.
  Usulkan perubahan hanya jika ada alasan dari data (misalnya sering dilewati, atau jurnal menyebut tanah terlalu basah).
  Jika jadwal sudah baik, kosongkan ([]).`,
  };
}

// ---------------------------------------------------------------------------
// Flow 8 (fitur tambahan): ringkasan pelajaran saat tanaman selesai atau gagal
// ---------------------------------------------------------------------------
export function buildLessonPrompt({ profile, plant, outcome, taskStats, journal }) {
  const data = {
    kondisi_pengguna: profileForPrompt(profile, plant.planting_location),
    tanaman: plantForPrompt(plant),
    hasil_akhir: outcome === "completed" ? "berhasil (panen / perawatan selesai)" : "gagal atau mati",
    statistik_tugas: taskStats,
    catatan_jurnal: journal,
  };

  return {
    system: BASE_SYSTEM,
    schema: LESSON_SCHEMA,
    user: `Buat ringkasan pelajaran dari perjalanan merawat tanaman ini. Data:
${JSON.stringify(data, null, 2)}

Tugas:
- summary: 2–3 kalimat ringkasan perjalanan tanaman.
- went_well: 1–3 hal yang sudah dilakukan dengan baik.
- to_improve: 1–3 hal yang bisa diperbaiki di penanaman berikutnya.
- next_suggestion: 1 kalimat saran tanaman atau langkah berikutnya untuk pengguna.
- Jika gagal, jangan menyalahkan pengguna. Fokus pada pelajaran yang bisa dipetik.`,
  };
}