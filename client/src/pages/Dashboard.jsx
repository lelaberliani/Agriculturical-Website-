// ✅ SELESAI — dashboard dan tracking harian (Flow 7) + pengingat evaluasi mingguan (Flow 8).
// Endpoint:
//   GET   /api/tasks/today  → { date, today: [...], overdue: [...] }
//   GET   /api/plants       → { plants: [...] }
//   PATCH /api/tasks/:id    → body { status: "done" | "skipped" | "pending" }
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import TaskItem from "../components/TaskItem";
import PlantCard from "../components/PlantCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import { formatDate } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();
  const [date, setDate] = useState(null);
  const [tasks, setTasks] = useState({ today: [], overdue: [] });
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busyTaskId, setBusyTaskId] = useState(null);
  const [showArchive, setShowArchive] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Ambil tugas dan tanaman sekaligus
      const [taskData, plantData] = await Promise.all([api.get("/tasks/today"), api.get("/plants")]);
      setDate(taskData.date);
      setTasks({ today: taskData.today, overdue: taskData.overdue });
      setPlants(plantData.plants);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Mengubah status satu tugas di state tanpa memuat ulang semuanya
  function applyStatus(list, taskId, status) {
    return list.map((t) => (t.id === taskId ? { ...t, status } : t));
  }

  async function handleTaskChange(taskId, status) {
    setBusyTaskId(taskId);
    setActionError(null);
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      setTasks((current) => ({
        today: applyStatus(current.today, taskId, status),
        // Tugas terlewat yang sudah dikerjakan/dilewati tetap terlihat sampai halaman dimuat ulang
        overdue: applyStatus(current.overdue, taskId, status),
      }));
      // Perbarui progres di kartu tanaman
      const task = [...tasks.today, ...tasks.overdue].find((t) => t.id === taskId);
      if (task) {
        const delta = (status === "done" ? 1 : 0) - (task.status === "done" ? 1 : 0);
        setPlants((current) =>
          current.map((p) => (p.id === task.plant_id ? { ...p, done_tasks: p.done_tasks + delta } : p))
        );
      }
    } catch (err) {
      setActionError(err);
    } finally {
      setBusyTaskId(null);
    }
  }

  const growing = plants.filter((p) => p.status === "growing");
  const archived = plants.filter((p) => p.status !== "growing");
  const needEvaluation = growing.filter((p) => p.evaluation_due);
  const doneCount = tasks.today.filter((t) => t.status === "done").length;
  const pendingOverdue = tasks.overdue.filter((t) => t.status === "pending").length;

  return (
    <div className="stack-lg">
      <header className="page-header row-between">
        <div>
          <h1>Halo, {user?.name?.split(" ")[0]} 🌱</h1>
          <p className="muted">
            {date ? formatDate(date) : "Hari ini"} · Ini yang perlu dikerjakan untuk kebunmu.
          </p>
        </div>
        <Link to="/plants/new" className="btn btn-primary">
          + Tambah tanaman
        </Link>
      </header>

      {loading && <LoadingSpinner label="Memuat tugas hari ini..." />}
      <ErrorMessage error={error} onRetry={loadDashboard} />

      {!loading && !error && (
        <>
          {/* Flow 8: pengingat evaluasi mingguan. AI baru dipanggil saat pengguna menekan tombol. */}
          {needEvaluation.length > 0 && (
            <div className="alert alert-info">
              <span>
                📋 Sudah seminggu! Saatnya evaluasi{" "}
                <strong>{needEvaluation.map((p) => p.nickname || p.plant_name).join(", ")}</strong>{" "}
                untuk melihat apakah jadwalnya perlu disesuaikan.
              </span>
              <Link to={`/plants/${needEvaluation[0].id}?tab=evaluasi`} className="btn btn-secondary btn-sm">
                Evaluasi sekarang
              </Link>
            </div>
          )}

          <section className="card stack">
            <div className="row-between">
              <h2>Tugas hari ini</h2>
              <span className="muted small">
                {doneCount}/{tasks.today.length} selesai
              </span>
            </div>
            {tasks.today.length > 0 && (
              <div className="progress" aria-label="Progres tugas hari ini">
                <div
                  className="progress-bar"
                  style={{ width: `${(doneCount / tasks.today.length) * 100}%` }}
                />
              </div>
            )}

            <ErrorMessage error={actionError} />

            {tasks.today.length === 0 && tasks.overdue.length === 0 ? (
              <p className="empty">
                {growing.length === 0
                  ? "Belum ada tanaman. Tambahkan tanaman pertamamu untuk mendapatkan jadwal perawatan."
                  : "Tidak ada tugas hari ini. Tanamanmu sedang santai. 🌤️"}
              </p>
            ) : (
              <>
                {tasks.overdue.length > 0 && (
                  <div className="stack-sm">
                    <p className="section-label danger">
                      Terlewat {pendingOverdue > 0 && `(${pendingOverdue} belum dikerjakan)`}
                    </p>
                    <ul className="task-list">
                      {tasks.overdue.map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          overdue
                          onChange={handleTaskChange}
                          busy={busyTaskId === task.id}
                        />
                      ))}
                    </ul>
                  </div>
                )}
                {tasks.today.length > 0 && (
                  <div className="stack-sm">
                    {tasks.overdue.length > 0 && <p className="section-label">Hari ini</p>}
                    <ul className="task-list">
                      {tasks.today.map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          onChange={handleTaskChange}
                          busy={busyTaskId === task.id}
                        />
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </section>

          <section className="stack">
            <h2>Tanamanku</h2>
            {growing.length === 0 ? (
              <div className="card empty">
                <p>Belum ada tanaman yang sedang dirawat.</p>
                <Link to="/plants/new" className="btn btn-secondary">
                  Mulai tanam pertamamu
                </Link>
              </div>
            ) : (
              <div className="grid-cards">
                {growing.map((plant) => (
                  <PlantCard key={plant.id} plant={plant} />
                ))}
              </div>
            )}
          </section>

          {archived.length > 0 && (
            <section className="stack">
              <button
                type="button"
                className="btn btn-ghost section-toggle"
                aria-expanded={showArchive}
                onClick={() => setShowArchive((v) => !v)}
              >
                {showArchive ? "▾" : "▸"} Arsip tanaman ({archived.length})
              </button>
              {showArchive && (
                <div className="grid-cards">
                  {archived.map((plant) => (
                    <PlantCard key={plant.id} plant={plant} />
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
