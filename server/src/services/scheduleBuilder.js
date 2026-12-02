// ✅ SELESAI — mengubah care journey (fase + frekuensi) menjadi daftar tugas bertanggal.
// Dipakai saat menyimpan tanaman (POST /api/plants, Flow 6 langkah "Ubah fase dan frekuensi").
//
// Contoh: fase "Penyemaian" 7 hari, tugas "Siram" frequency_days 1, mulai 2026-11-11
//   → tugas Siram pada 11, 12, 13, 14, 15, 16, 17 November.
// frequency_days 0 → tugas hanya sekali, di hari pertama fase.
//
// Coba jalankan:  npm run test:schedule

import { addDays } from "../utils/date.js";
import { SCHEDULE_LIMITS } from "../utils/constants.js";

export function buildTasksFromJourney(journey, startDate) {
  const tasks = [];
  let phaseStartOffset = 0;

  for (const phase of journey.phases) {
    for (const task of phase.tasks) {
      const step = task.frequency_days > 0 ? task.frequency_days : phase.duration_days; // 0 = sekali

      for (let day = 0; day < phase.duration_days; day += step) {
        tasks.push({
          title: task.title,
          description: task.description,
          phase: phase.name,
          due_date: addDays(startDate, phaseStartOffset + day),
        });
      }
    }
    phaseStartOffset += phase.duration_days;
    if (phaseStartOffset >= SCHEDULE_LIMITS.maxDays) break;
  }

  // Urutkan berdasarkan tanggal, lalu batasi jumlahnya
  tasks.sort((a, b) => a.due_date.localeCompare(b.due_date));
  return tasks.slice(0, SCHEDULE_LIMITS.maxTasks);
}
