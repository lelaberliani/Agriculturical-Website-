// ✅ SELESAI — mengubah care journey (fase + frekuensi) menjadi daftar tugas bertanggal.
// Dipakai saat menyimpan tanaman (POST /api/plants, Flow 6 langkah "Ubah fase dan frekuensi").
//
// Tiap tugas punya:
//   start_day      = hari ke berapa di dalam fase tugas itu pertama kali dilakukan (0 = hari pertama fase)
//   frequency_days = diulang setiap berapa hari setelah start_day; 0 = hanya sekali, tepat di start_day
//
// Contoh: fase "Penyemaian" 7 hari, mulai 2026-11-11
//   - "Siram" start_day 0, frequency_days 1  → 11, 12, 13, 14, 15, 16, 17 November
//   - "Pindah bibit" start_day 6, frequency_days 0 → hanya 17 November
//
// Journey lama atau template fallback yang belum punya start_day dianggap start_day 0,
// jadi perilakunya sama seperti sebelumnya.
//
// CATATAN: rumus jumlah kemunculan tugas di sini harus sama dengan countOccurrences()
// di llm/validators.js. Jika perulangan diubah, ubah juga fungsi itu.
//
// Coba jalankan:  npm run test:schedule

import { addDays } from "../utils/date.js";
import { SCHEDULE_LIMITS } from "../utils/constants.js";

export function buildTasksFromJourney(journey, startDate) {
  const tasks = [];
  let phaseStartOffset = 0;

  for (const phase of journey.phases) {
    for (const task of phase.tasks) {
      // Jaga-jaga jika start_day kosong atau di luar rentang fase
      const first = Math.min(Math.max(task.start_day ?? 0, 0), phase.duration_days - 1);
      const step = task.frequency_days > 0 ? task.frequency_days : phase.duration_days; // 0 = sekali

      for (let day = first; day < phase.duration_days; day += step) {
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

  // Urutkan berdasarkan tanggal, lalu batasi jumlahnya.
  // sort() stabil, jadi tugas di hari yang sama tetap urut sesuai urutan di journey.
  tasks.sort((a, b) => a.due_date.localeCompare(b.due_date));
  return tasks.slice(0, SCHEDULE_LIMITS.maxTasks);
}