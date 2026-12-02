// ✅ SELESAI — care journey cadangan (README bagian 10, "Care journey gagal terus").
// Dipakai jika Gemini gagal setelah semua percobaan, supaya pengguna tetap bisa lanjut.
// Template ini sengaja umum; tampilkan keterangan bahwa ini jadwal standar, bukan hasil AI.

const TEMPLATES = {
  // Sayuran daun cepat panen (kangkung, bayam, sawi, selada)
  sayur: {
    phases: [
      {
        name: "Persiapan",
        duration_days: 1,
        tasks: [
          { title: "Siapkan pot dan media tanam", frequency_days: 0, description: "Campur tanah, kompos, dan sekam dengan perbandingan sama rata." },
        ],
        tips: ["Pastikan pot punya lubang di bagian bawah agar air tidak menggenang."],
      },
      {
        name: "Penyemaian",
        duration_days: 7,
        tasks: [
          { title: "Siram media tanam", frequency_days: 1, description: "Jaga tanah tetap lembap, jangan sampai tergenang." },
        ],
        tips: ["Letakkan di tempat teduh pada minggu pertama."],
      },
      {
        name: "Pertumbuhan",
        duration_days: 21,
        tasks: [
          { title: "Siram tanaman", frequency_days: 1, description: "Siram pagi atau sore hari." },
          { title: "Beri pupuk organik", frequency_days: 7, description: "Gunakan pupuk organik cair sesuai petunjuk kemasan." },
          { title: "Cek hama di daun", frequency_days: 3, description: "Buang daun yang berlubang atau menguning." },
        ],
        tips: ["Pindahkan ke tempat yang terkena matahari pagi."],
      },
      {
        name: "Panen",
        duration_days: 7,
        tasks: [
          { title: "Panen tanaman", frequency_days: 0, description: "Panen pagi hari agar sayuran tetap segar." },
        ],
        tips: ["Beberapa sayuran seperti kangkung bisa tumbuh lagi setelah dipotong."],
      },
    ],
  },

  // Tanaman hias (tidak ada panen)
  hias: {
    phases: [
      {
        name: "Adaptasi",
        duration_days: 14,
        tasks: [
          { title: "Cek kelembapan tanah", frequency_days: 3, description: "Siram hanya jika tanah bagian atas sudah kering." },
        ],
        tips: ["Hindari memindah-mindahkan pot selama masa adaptasi."],
      },
      {
        name: "Perawatan rutin",
        duration_days: 60,
        tasks: [
          { title: "Siram tanaman", frequency_days: 3, description: "Siram secukupnya, jangan sampai tergenang." },
          { title: "Bersihkan daun", frequency_days: 14, description: "Lap debu di daun dengan kain lembap." },
          { title: "Beri pupuk", frequency_days: 30, description: "Gunakan pupuk khusus tanaman hias dengan dosis ringan." },
        ],
        tips: ["Buang daun yang layu agar tanaman tetap sehat."],
      },
    ],
  },
};

// Buah dan herbal memakai template sayur (paling umum), tanaman lain juga.
export function getFallbackJourney(plantName, plantType) {
  const template = plantType === "hias" ? TEMPLATES.hias : TEMPLATES.sayur;
  return {
    plant_name: plantName,
    plant_type: plantType || "lainnya",
    is_fallback: true,
    // structuredClone supaya template asli tidak ikut berubah
    phases: structuredClone(template.phases),
  };
}
