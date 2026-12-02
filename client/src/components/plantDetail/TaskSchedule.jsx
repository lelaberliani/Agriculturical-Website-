// Jadwal tugas satu tanaman, dikelompokkan per tanggal.
// Pilihan tampilan: "Mendatang" (hari ini dan seterusnya + yang terlewat) atau "Riwayat".
import { useState } from "react";
import { api } from "../../services/api";
import TaskItem from "../TaskItem";
import ErrorMessage from "../ErrorMessage";
import { formatDate } from "../../utils/format";

const PAGE_SIZE_DAYS = 14;

export default function TaskSchedule({ tasks, today, editable, onTaskUpdated }) {
  const [view, setView] = useState("upcoming");
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [visibleDays, setVisibleDays] = useState(PAGE_SIZE_DAYS);

  async function handleChange(taskId, status) {
    setBusyId(taskId);
    setError(null);
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      onTaskUpdated(taskId, status);
    } catch (err) {
      setError(err);
    } finally {
      setBusyId(null);
    }
  }

  const overdue = tasks.filter((t) => t.due_date < today && t.status === "pending");
  const upcoming = tasks.filter((t) => t.due_date >= today);
  const history = tasks.filter((t) => t.due_date < today && t.status !== "pending").reverse();
  const list = view === "upcoming" ? upcoming : history;

  // Kelompokkan per tanggal: { "2026-11-28": [tugas, ...], ... }
  const groups = [];
  for (const task of list) {
    const last = groups.at(-1);
    if (last?.date === task.due_date) last.tasks.push(task);
    else groups.push({ date: task.due_date, tasks: [task] });
  }
  const shownGroups = groups.slice(0, visibleDays);

  return (
    <section className="card stack">
      <div className="row-between">
        <h2>Jadwal perawatan</h2>
        <div className="segmented" role="group" aria-label="Pilih tampilan jadwal">
          <button
            type="button"
            className={view === "upcoming" ? "active" : ""}
            onClick={() => { setView("upcoming"); setVisibleDays(PAGE_SIZE_DAYS); }}
          >
            Mendatang
          </button>
          <button
            type="button"
            className={view === "history" ? "active" : ""}
            onClick={() => { setView("history"); setVisibleDays(PAGE_SIZE_DAYS); }}
          >
            Riwayat
          </button>
        </div>
      </div>

      <ErrorMessage error={error} />

      {view === "upcoming" && overdue.length > 0 && (
        <div className="stack-sm">
          <p className="section-label danger">Terlewat ({overdue.length})</p>
          <ul className="task-list">
            {overdue.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                overdue
                showPlant={false}
                busy={busyId === task.id}
                onChange={editable ? handleChange : undefined}
              />
            ))}
          </ul>
        </div>
      )}

      {shownGroups.length === 0 && (
        <p className="empty">
          {view === "upcoming" ? "Tidak ada tugas mendatang." : "Belum ada riwayat tugas."}
        </p>
      )}

      {shownGroups.map((group) => (
        <div key={group.date} className="stack-sm">
          <p className={group.date === today ? "section-label today" : "section-label"}>
            {group.date === today ? "Hari ini · " : ""}
            {formatDate(group.date)}
          </p>
          <ul className="task-list">
            {group.tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                showPlant={false}
                busy={busyId === task.id}
                // Hanya tugas hari ini dan riwayat yang boleh diubah; tugas masa depan belum bisa dicentang
                onChange={editable && task.due_date <= today ? handleChange : undefined}
              />
            ))}
          </ul>
        </div>
      ))}

      {groups.length > visibleDays && (
        <button type="button" className="btn btn-ghost" onClick={() => setVisibleDays((n) => n + PAGE_SIZE_DAYS)}>
          Tampilkan lebih banyak ({groups.length - visibleDays} hari lagi)
        </button>
      )}
    </section>
  );
}
