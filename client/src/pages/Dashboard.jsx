
import { useCallback, useEffect, useState } from "react";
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

  // ==========================================
  // 2. NOTIFICATION STATES
  // ==========================================

  const [emailEnabled, setEmailEnabled] = useState(false);

  const [notificationLoading, setNotificationLoading] =
    useState(true);

  const [notificationSaving, setNotificationSaving] =
    useState(false);

  const [notificationError, setNotificationError] =
    useState("");

  const [notificationMessage, setNotificationMessage] =
    useState("");

  // ==========================================
  // 3. LOAD DASHBOARD DATA
  // ==========================================

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch today's tasks and plants simultaneously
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

    } catch (err) {
      setError(err);

    } finally {
      setLoading(false);
    }
  }, []);

  // Load dashboard when component mounts
  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // ==========================================
  // 4. LOAD NOTIFICATION PREFERENCES
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadPreferences() {
      try {
        const preferences = await getNotificationPreferences();

        if (!cancelled) {
          setEmailEnabled(
            Boolean(preferences.email_enabled)
          );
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
      // Update preference in MySQL through backend API
      const result = await updateNotificationPreferences(enabled);

      // Update UI only after successful response
      setEmailEnabled(Boolean(result.email_enabled));

      setNotificationMessage(
        enabled
          ? "Email reminder berhasil diaktifkan!"
          : "Email reminder berhasil dinonaktifkan!"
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
      task.id === taskId
        ? { ...task, status }
        : task
    );
  }

  async function handleTaskChange(taskId, status) {
    setBusyTaskId(taskId);
    setActionError(null);

    try {
      await api.patch(`/tasks/${taskId}`, { status });

      // Update task state without reloading dashboard
      setTasks((current) => ({
        today: applyStatus(current.today, taskId, status),

        overdue: applyStatus(
          current.overdue,
          taskId,
          status
        ),
      }));

      // Update plant progress
      const task = [
        ...tasks.today,
        ...tasks.overdue,
      ].find((item) => item.id === taskId);

      if (task) {
        const delta =
          (status === "done" ? 1 : 0) -
          (task.status === "done" ? 1 : 0);

        setPlants((current) =>
          current.map((plant) =>
            plant.id === task.plant_id
              ? {
                  ...plant,
                  done_tasks: plant.done_tasks + delta,
                }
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

  const growing = plants.filter(
    (plant) => plant.status === "growing"
  );

  const archived = plants.filter(
    (plant) => plant.status !== "growing"
  );

  const needEvaluation = growing.filter(
    (plant) => plant.evaluation_due
  );

  const doneCount = tasks.today.filter(
    (task) => task.status === "done"
  ).length;

  const pendingOverdue = tasks.overdue.filter(
    (task) => task.status === "pending"
  ).length;

  // ==========================================
  // 8. RENDER DASHBOARD
  // ==========================================

  return (
    <div className="stack-lg">

      {/* Welcome Header */}
      <header className="page-header row-between">

        <div>
          <h1>
            Halo, {user?.name?.split(" ")[0]} 🌱
          </h1>

          <p className="muted">
            {date ? formatDate(date) : "Hari ini"} ·
            {" "}Ini yang perlu dikerjakan untuk kebunmu.
          </p>
        </div>

        <Link
          to="/plants/new"
          className="btn btn-primary"
        >
          + Tambah tanaman
        </Link>

      </header>

      {/* ======================================
          EMAIL NOTIFICATION SETTINGS
      ====================================== */}

      <NotificationSettings
        enabled={emailEnabled}
        loading={notificationLoading}
        saving={notificationSaving}
        onToggle={handleNotificationToggle}
        error={notificationError}
        message={notificationMessage}
      />

      {/* ======================================
          DASHBOARD LOADING & ERROR
      ====================================== */}

      {loading && (
        <LoadingSpinner label="Memuat tugas hari ini..." />
      )}

      <ErrorMessage
        error={error}
        onRetry={loadDashboard}
      />

      {!loading && !error && (
        <>

          {/* ==================================
              WEEKLY PLANT EVALUATION REMINDER
          ================================== */}

          {needEvaluation.length > 0 && (
            <div className="alert alert-info">

              <span>
                📋 Sudah seminggu! Saatnya evaluasi{" "}

                <strong>
                  {needEvaluation
                    .map(
                      (plant) =>
                        plant.nickname || plant.plant_name
                    )
                    .join(", ")}
                </strong>{" "}

                untuk melihat apakah jadwalnya perlu disesuaikan.
              </span>

              <Link
                to={`/plants/${needEvaluation[0].id}?tab=evaluasi`}
                className="btn btn-secondary btn-sm"
              >
                Evaluasi sekarang
              </Link>

            </div>
          )}

          {/* ==================================
              TODAY'S TASKS
          ================================== */}

          <section className="card stack">

            <div className="row-between">
              <h2>Tugas hari ini</h2>

              <span className="muted small">
                {doneCount}/{tasks.today.length} selesai
              </span>
            </div>

            {/* Task Progress */}
            {tasks.today.length > 0 && (
              <div
                className="progress"
                aria-label="Progres tugas hari ini"
              >
                <div
                  className="progress-bar"
                  style={{
                    width: `${
                      (doneCount / tasks.today.length) * 100
                    }%`,
                  }}
                />
              </div>
            )}

            <ErrorMessage error={actionError} />

            {/* Empty State */}
            {tasks.today.length === 0 &&
            tasks.overdue.length === 0 ? (

              <p className="empty">
                {growing.length === 0
                  ? "Belum ada tanaman. Tambahkan tanaman pertamamu untuk mendapatkan jadwal perawatan."
                  : "Tidak ada tugas hari ini. Tanamanmu sedang santai. 🌤️"}
              </p>

            ) : (

              <>

                {/* Overdue Tasks */}
                {tasks.overdue.length > 0 && (
                  <div className="stack-sm">

                    <p className="section-label danger">
                      Terlewat{" "}
                      {pendingOverdue > 0 &&
                        `(${pendingOverdue} belum dikerjakan)`}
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

                {/* Today's Tasks */}
                {tasks.today.length > 0 && (
                  <div className="stack-sm">

                    {tasks.overdue.length > 0 && (
                      <p className="section-label">
                        Hari ini
                      </p>
                    )}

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

          {/* ==================================
              ACTIVE PLANTS
          ================================== */}

          <section className="stack">

            <h2>Tanamanku</h2>

            {growing.length === 0 ? (

              <div className="card empty">
                <p>
                  Belum ada tanaman yang sedang dirawat.
                </p>

                <Link
                  to="/plants/new"
                  className="btn btn-secondary"
                >
                  Mulai tanam pertamamu
                </Link>
              </div>

            ) : (

              <div className="grid-cards">
                {growing.map((plant) => (
                  <PlantCard
                    key={plant.id}
                    plant={plant}
                  />
                ))}
              </div>

            )}

          </section>

          {/* ==================================
              ARCHIVED PLANTS
          ================================== */}

          {archived.length > 0 && (
            <section className="stack">

              <button
                type="button"
                className="btn btn-ghost section-toggle"
                aria-expanded={showArchive}
                onClick={() =>
                  setShowArchive((current) => !current)
                }
              >
                {showArchive ? "▾" : "▸"} Arsip tanaman (
                {archived.length})
              </button>

              {showArchive && (
                <div className="grid-cards">
                  {archived.map((plant) => (
                    <PlantCard
                      key={plant.id}
                      plant={plant}
                    />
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
