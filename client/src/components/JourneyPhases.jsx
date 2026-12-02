// Menampilkan fase care journey (nama, durasi, tugas, tips).
// Dipakai di pratinjau (CareJourneyStep) dan di halaman detail tanaman.
// props: journey = { phases: [{ name, duration_days, tasks: [{title, frequency_days, description}], tips: [] }] }
//        currentDay = hari ke berapa sejak tanaman mulai (opsional, untuk menandai fase aktif)
import { frequencyLabel } from "../utils/format";

export default function JourneyPhases({ journey, currentDay = null }) {
  let dayStart = 1;

  return (
    <ol className="phases">
      {journey.phases.map((phase, index) => {
        const from = dayStart;
        const to = dayStart + phase.duration_days - 1;
        dayStart = to + 1;
        const isActive = currentDay !== null && currentDay >= from && currentDay <= to;
        const isPast = currentDay !== null && currentDay > to;

        return (
          <li key={`${phase.name}-${index}`} className={`phase ${isActive ? "phase-active" : ""} ${isPast ? "phase-past" : ""}`}>
            <div className="phase-marker" aria-hidden="true">
              {isPast ? "✓" : index + 1}
            </div>
            <div className="phase-body">
              <div className="row-between">
                <h3>{phase.name}</h3>
                <span className="small muted">
                  Hari {from}–{to} · {phase.duration_days} hari
                  {isActive && <span className="badge badge-growing">Sekarang</span>}
                </span>
              </div>
              {phase.tasks.length > 0 && (
                <ul className="phase-tasks">
                  {phase.tasks.map((task, i) => (
                    <li key={`${task.title}-${i}`}>
                      <strong>{task.title}</strong>{" "}
                      <span className="freq">{frequencyLabel(task.frequency_days)}</span>
                      {task.description && <p className="small muted">{task.description}</p>}
                    </li>
                  ))}
                </ul>
              )}
              {phase.tips?.length > 0 && (
                <ul className="tips">
                  {phase.tips.map((tip, i) => (
                    <li key={i}>💡 {tip}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
