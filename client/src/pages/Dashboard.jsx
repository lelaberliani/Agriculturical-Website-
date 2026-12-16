import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import {
  api,
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../services/api.js";

import NotificationSettings from "../components/NotificationSettings";
import { useAuth } from "../context/AuthContext";
import TaskItem from "../components/TaskItem";
import PlantCard from "../components/PlantCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import { formatDate } from "../utils/format";

const DAILY_TIPS = [
  "Siram tanaman pada pagi hari agar tanah tetap lembap.",
  "Periksa kelembapan tanah sebelum menyiram. Jika bagian atas masih basah, tunda penyiraman.",
  "Pastikan air bisa mengalir keluar dari pot agar akar tidak membusuk.",
  "Putar posisi pot sesekali agar tanaman mendapat cahaya secara merata.",
  "Gunakan air bersuhu ruang saat menyiram tanaman.",
];

// Jeda (ms) antara tugas dicentang/dilewati dan kartunya pindah ke bawah.
// Beri waktu agar pengguna melihat perubahan status dulu, dan bisa
// membatalkan kalau salah centang. Ubah angka ini sesuai selera.
const REORDER_DELAY_MS = 600;

export default function Dashboard() {
  const { user } = useAuth();

  // ==========================================
  // 1. DASHBOARD STATES
  // ==========================================
  const [date, setDate] = useState(null);
  const [tasks, setTasks] = useState({
    today: [],
    overdue: [],
  });
  const [plants, setPlants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const [busyTaskId, setBusyTaskId] = useState(null);
  const [showArchive, setShowArchive] = useState(false);

  // Status "beku" untuk keperluan pengurutan saja: { [taskId]: status lama }.
  // Selama ada entri di sini, tugas itu masih diurutkan dengan status lamanya,
  // sehingga kartunya belum pindah. Entri dihapus setelah REORDER_DELAY_MS.
  const [sortStatus, setSortStatus] = useState({});
  const reorderTimers = useRef({});

  // ==========================================
  // 2. NOTIFICATION STATES
  // ==========================================
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(true);
  const [notificationSaving, setNotificationSaving] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");

  // ==========================================
  // 3. LOAD DASHBOARD DATA
  // ==========================================
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [taskData, plantData] = await Promise.all([
        api.get("/tasks/today"),
        api.get("/plants"),
      ]);

      setDate(taskData.date);
      setTasks({
        today: taskData.today,
        overdue: taskData.overdue,
      });
      setPlants(plantData.plants);
      setSortStatus({});
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Bersihkan semua timer jika halaman ditutup
  useEffect(() => {
    const timers = reorderTimers.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  // ==========================================
  // 4. LOAD NOTIFICATION PREFERENCES
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    async function loadPreferences() {
      try {
        const preferences = await getNotificationPreferences();
        if (!cancelled) {
          setEmailEnabled(Boolean(preferences.email_enabled));
        }
      } catch (err) {
        if (!cancelled) {
          setNotificationError(err.message);
        }
      } finally {
        if (!cancelled) {
          setNotificationLoading(false);
        }
      }
    }

    loadPreferences();
    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // 5. HANDLE NOTIFICATION TOGGLE
  // ==========================================
  async function handleNotificationToggle(enabled) {
    setNotificationSaving(true);
    setNotificationError("");
    setNotificationMessage("");

    try {
      const result = await updateNotificationPreferences(enabled);
      setEmailEnabled(Boolean(result.email_enabled));
      setNotificationMessage(
        enabled
          ? "Pengingat email aktif. Tugas harian akan dikirim pukul 08.00 WITA."
          : "Pengingat email berhasil dinonaktifkan."
      );
    } catch (err) {
      setNotificationError(err.message);
    } finally {
      setNotificationSaving(false);
    }
  }

  // ==========================================
  // 6. TASK STATUS MANAGEMENT
  // ==========================================
  function applyStatus(list, taskId, status) {
    return list.map((task) =>
      task.id === taskId ? { ...task, status } : task
    );
  }

  // Tahan posisi kartu dengan status lamanya, lalu lepas setelah jeda
  function holdThenReorder(taskId, previousStatus) {
    setSortStatus((current) => ({
      ...current,
      // Jika sudah beku (centang berulang cepat), pertahankan status awal
      [taskId]: current[taskId] ?? previousStatus,
    }));

    clearTimeout(reorderTimers.current[taskId]);
    reorderTimers.current[taskId] = setTimeout(() => {
      setSortStatus((current) => {
        const next = { ...current };
        delete next[taskId];
        return next;
      });
      delete reorderTimers.current[taskId];
    }, REORDER_DELAY_MS);
  }

  async function handleTaskChange(taskId, status) {
    setBusyTaskId(taskId);
    setActionError(null);

    // Ambil status lama sebelum diubah
    const task = [...tasks.today, ...tasks.overdue].find(
      (item) => item.id === taskId
    );

    try {
      await api.patch(`/tasks/${taskId}`, { status });

      // Hanya bekukan posisi jika request berhasil
      if (task) holdThenReorder(taskId, task.status);

      setTasks((current) => ({
        today: applyStatus(current.today, taskId, status),
        overdue: applyStatus(current.overdue, taskId, status),
      }));

      if (task) {
        const delta =
          (status === "done" ? 1 : 0) -
          (task.status === "done" ? 1 : 0);

        setPlants((current) =>
          current.map((plant) =>
            plant.id === task.plant_id
              ? { ...plant, done_tasks: plant.done_tasks + delta }
              : plant
          )
        );
      }
    } catch (err) {
      setActionError(err);
    } finally {
      setBusyTaskId(null);
    }
  }

  // ==========================================
  // 7. DASHBOARD DERIVED DATA
  // ==========================================
  const growing = plants.filter((plant) => plant.status === "growing");
  const archived = plants.filter((plant) => plant.status !== "growing");
  const needEvaluation = growing.filter((plant) => plant.evaluation_due);

  const allVisibleTasks = [...tasks.overdue, ...tasks.today];
  const totalTasks = allVisibleTasks.length;
  const doneTotalCount = allVisibleTasks.filter(
    (task) => task.status === "done"
  ).length;

  const progressPercent =
    totalTasks > 0 ? Math.round((doneTotalCount / totalTasks) * 100) : 0;

  const pendingOverdue = tasks.overdue.filter(
    (task) => task.status === "pending"
  ).length;

  // Tugas pending di atas, yang sudah selesai/dilewati di bawah.
  // Selama jeda berjalan, urutan memakai status lama (sortStatus).
  // sort() stabil, jadi urutan asli dari server tetap terjaga per kelompok.
  function orderKey(task) {
    const effective = sortStatus[task.id] ?? task.status;
    return effective === "pending" ? 0 : 1;
  }

  function pendingFirst(list) {
    return [...list].sort((a, b) => orderKey(a) - orderKey(b));
  }

  const todaySorted = pendingFirst(tasks.today);
  const overdueSorted = pendingFirst(tasks.overdue);

  const tipIndex = new Date().getDate() % DAILY_TIPS.length;
  const todayTip = DAILY_TIPS[tipIndex];

  // SVG Ring calculation
  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (progressPercent / 100) * ringCircumference;

  // ==========================================
  // 8. RENDER DASHBOARD
  // ==========================================
  return (
    <div className="stack-lg">
      {/* Welcome Header */}
      <header className="page-header row-between">
        <div>
          <h1 style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <span>Halo, {user?.name?.split(" ")[0]}</span>
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: "var(--green-600)" }}
              aria-hidden="true"
            >
              <path d="M7 20h10" />
              <path d="M10 20c5.5-2.5.8-6.4 3-10" />
              <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
              <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
            </svg>
          </h1>

          <p className="muted">
            {date ? formatDate(date) : "Hari ini"} · Berikut jadwal perawatan tanamanmu.
          </p>
        </div>

        <Link to="/plants/new" className="btn btn-primary">
          + Tambah tanaman
        </Link>
      </header>

      {/* Main Two-Column Layout */}
      <div className="dashboard-grid">
        {/* LEFT COLUMN: Email Reminder & Tasks */}
        <div className="dashboard-main">
          <NotificationSettings
            enabled={emailEnabled}
            loading={notificationLoading}
            saving={notificationSaving}
            onToggle={handleNotificationToggle}
            error={notificationError}
            message={notificationMessage}
          />

          {loading && <LoadingSpinner label="Memuat tugas..." />}

          <ErrorMessage error={error} onRetry={loadDashboard} />

          {!loading && !error && (
            <>
              {needEvaluation.length > 0 && (
                <div className="alert alert-warning">
                  <span>
                    Saatnya mengevaluasi{" "}
                    <strong>
                      {needEvaluation
                        .map((plant) => plant.nickname || plant.plant_name)
                        .join(", ")}
                    </strong>
                    . Periksa perkembangannya dan sesuaikan jadwal perawatan
                    jika diperlukan.
                  </span>

                  <Link
                    to={`/plants/${needEvaluation[0].id}?tab=evaluasi`}
                    className="btn btn-secondary btn-sm"
                  >
                    Mulai evaluasi
                  </Link>
                </div>
              )}

              {/* TODAY'S TASKS CARD */}
              <section className="card stack">
                <div className="row-between">
                  <h2>Tugas perawatan</h2>

                  <div className="progress-pill-group">
                    <span className="progress-count-pill">
                      {doneTotalCount} dari {totalTasks} selesai
                    </span>

                    <div
                      style={{
                        position: "relative",
                        width: 38,
                        height: 38,
                        display: "grid",
                        placeItems: "center",
                      }}
                      aria-label={`Progres ${progressPercent}%`}
                    >
                      <svg
                        width="38"
                        height="38"
                        style={{ transform: "rotate(-90deg)" }}
                      >
                        <circle
                          cx="19"
                          cy="19"
                          r={ringRadius}
                          fill="var(--cream-50)"
                          stroke="var(--border)"
                          strokeWidth="3"
                        />
                        <circle
                          cx="19"
                          cy="19"
                          r={ringRadius}
                          fill="transparent"
                          stroke="var(--green-700)"
                          strokeWidth="3"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span
                        style={{
                          position: "absolute",
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          color: "var(--green-900)",
                        }}
                      >
                        {progressPercent}%
                      </span>
                    </div>
                  </div>
                </div>

                <ErrorMessage error={actionError} />

                {tasks.today.length === 0 && tasks.overdue.length === 0 ? (
                  <p className="empty">
                    {growing.length === 0
                      ? "Belum ada tanaman. Tambahkan tanaman pertamamu untuk mulai membuat jadwal perawatan."
                      : "Tidak ada tugas untuk saat ini. Semua tanamanmu sudah terjadwal."}
                  </p>
                ) : (
                  <>
                    {/* Overdue Tasks */}
                    {tasks.overdue.length > 0 && (
                      <div className="stack-sm">
                        <p className="section-label danger">
                          Tugas terlewat{" "}
                          {pendingOverdue > 0 &&
                            `(${pendingOverdue} belum selesai)`}
                        </p>

                        <ul className="task-list">
                          {overdueSorted.map((task) => (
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

                    {/* Today's Tasks */}
                    {tasks.today.length > 0 && (
                      <div className="stack-sm">
                        {tasks.overdue.length > 0 && (
                          <p className="section-label today">Hari ini</p>
                        )}

                        <ul className="task-list">
                          {todaySorted.map((task) => (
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
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Plants & Daily Tips */}
        <aside className="dashboard-sidebar">
          <section className="card stack">
            <div className="row-between">
              <h2>
                Tanamanku {growing.length > 0 ? `(${growing.length})` : ""}
              </h2>
            </div>

            {loading ? (
              <LoadingSpinner label="Memuat tanaman..." />
            ) : growing.length === 0 ? (
              <div className="empty">
                <p>Belum ada tanaman yang sedang dirawat.</p>
                <Link to="/plants/new" className="btn btn-secondary btn-sm">
                  Tambah tanaman
                </Link>
              </div>
            ) : (
              <div className="stack">
                {growing.map((plant) => (
                  <PlantCard key={plant.id} plant={plant} />
                ))}
              </div>
            )}
          </section>

          {/* Daily Tips */}
          <div className="tip-card">
            <div className="tip-card-title">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ color: "var(--green-700)" }}
                aria-hidden="true"
              >
                <path d="M9 18h6" />
                <path d="M10 22h4" />
                <path d="M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.3 1 2.3h6c0-1 .3-1.7 1-2.3A7 7 0 0 0 12 2z" />
              </svg>
              <span>Tips hari ini</span>
            </div>
            <p className="muted small">{todayTip}</p>
          </div>

          {/* Archived Plants */}
          {archived.length > 0 && (
            <section className="card stack-sm">
              <button
                type="button"
                className="btn btn-ghost section-toggle"
                aria-expanded={showArchive}
                onClick={() => setShowArchive((current) => !current)}
              >
                {showArchive ? "▾" : "▸"} Arsip tanaman ({archived.length})
              </button>

              {showArchive && (
                <div className="stack">
                  {archived.map((plant) => (
                    <PlantCard key={plant.id} plant={plant} />
                  ))}
                </div>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}