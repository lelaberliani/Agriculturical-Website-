// Satu baris tugas dengan tombol selesai dan lewati (Flow 7).
// props:
//   task       = { id, title, description, phase, due_date, status, plant_name?, nickname? }
//   onChange   = fungsi (taskId, statusBaru); jika tidak diisi, tugas hanya ditampilkan (read-only)
//   overdue    = true jika tugas ini terlewat (tanggalnya sebelum hari ini)
//   busy       = true saat perubahan sedang dikirim ke backend
//   showPlant  = tampilkan nama tanaman (default true; di halaman detail tanaman diset false)
import { formatDate } from "../utils/format";

export default function TaskItem({ task, onChange, overdue = false, busy = false, showPlant = true }) {
  const isDone = task.status === "done";
  const isSkipped = task.status === "skipped";
  const readOnly = !onChange;

  return (
    <li className={`task ${isDone ? "task-done" : ""} ${isSkipped ? "task-skipped" : ""}`}>
      <button
        type="button"
        className="task-check"
        aria-label={isDone ? "Batalkan selesai" : "Tandai selesai"}
        aria-pressed={isDone}
        disabled={busy || readOnly}
        onClick={() => onChange?.(task.id, isDone ? "pending" : "done")}
      >
        {isDone ? "✓" : isSkipped ? "–" : ""}
      </button>

      <div className="task-body">
        <p className="task-title">{task.title}</p>
        <p className="small muted">
          {showPlant && (task.nickname || task.plant_name)}
          {showPlant && task.phase && " · "}
          {task.phase}
          {overdue && task.status === "pending" && (
            <span className="badge badge-failed">Terlewat · {formatDate(task.due_date, { withYear: false })}</span>
          )}
          {isSkipped && <span className="badge badge-muted">Dilewati</span>}
        </p>
        {task.description && <p className="small">{task.description}</p>}
      </div>

      {!readOnly && isSkipped && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={busy}
          onClick={() => onChange(task.id, "pending")}
        >
          Batal
        </button>
      )}
      {!readOnly && !isDone && !isSkipped && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={busy}
          onClick={() => onChange(task.id, "skipped")}
        >
          Lewati
        </button>
      )}
    </li>
  );
}
