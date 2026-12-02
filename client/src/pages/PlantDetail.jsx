// ✅ SELESAI — detail satu tanaman.
// Endpoint: GET /api/plants/:id → { plant, today, tasks, journal, evaluations }
// Tab: Jadwal (Flow 7) · Fase & tips · Jurnal (Flow 7) · Evaluasi (Flow 8)
// Bagian bawah: tandai selesai/gagal + ringkasan pelajaran (Flow 8)
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router";
import { api } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import JourneyPhases from "../components/JourneyPhases";
import TaskSchedule from "../components/plantDetail/TaskSchedule";
import JournalSection from "../components/plantDetail/JournalSection";
import EvaluationSection from "../components/plantDetail/EvaluationSection";
import StatusSection from "../components/plantDetail/StatusSection";
import { PLANT_TYPE_LABELS, PLANT_STATUS_LABELS } from "../constants";
import { dayNumber, formatDate } from "../utils/format";

const TABS = [
  { id: "jadwal", label: "Jadwal" },
  { id: "fase", label: "Fase & tips" },
  { id: "jurnal", label: "Jurnal" },
  { id: "evaluasi", label: "Evaluasi" },
];

export default function PlantDetail() {
  const { id } = useParams(); // dari URL /plants/:id
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = TABS.some((t) => t.id === searchParams.get("tab")) ? searchParams.get("tab") : "jadwal";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await api.get(`/plants/${id}`));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  if (loading) return <LoadingSpinner label="Memuat tanaman..." />;
  if (error || !data) {
    return (
      <div className="stack">
        <Link to="/dashboard" className="back-link">← Dashboard</Link>
        <ErrorMessage error={error} onRetry={load} />
      </div>
    );
  }

  const { plant, tasks, journal, evaluations, today } = data;
  const isGrowing = plant.status === "growing";
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const currentDay = dayNumber(plant.start_date, today);
  const pendingDecision = evaluations.some((e) => e.accepted === null);

  // Memperbarui satu tugas di state setelah dicentang/dilewati
  function handleTaskUpdated(taskId, status) {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    }));
  }

  return (
    <div className="stack-lg">
      <Link to="/dashboard" className="back-link">← Dashboard</Link>

      {location.state?.justCreated && (
        <div className="alert alert-success">
          🎉 Tanaman tersimpan! Jadwal perawatan sudah dibuat dan muncul di dashboard setiap hari.
        </div>
      )}

      <header className="card plant-hero">
        <div className="row-between">
          <div>
            <p className="eyebrow">{PLANT_TYPE_LABELS[plant.plant_type]}</p>
            <h1>{plant.nickname || plant.plant_name}</h1>
            {plant.nickname && <p className="muted">{plant.plant_name}</p>}
          </div>
          <span className={`badge badge-lg badge-${plant.status}`}>{PLANT_STATUS_LABELS[plant.status]}</span>
        </div>
        <dl className="hero-facts">
          <div>
            <dt>Lokasi</dt>
            <dd>{plant.planting_location}</dd>
          </div>
          <div>
            <dt>Mulai</dt>
            <dd>{formatDate(plant.start_date)}</dd>
          </div>
          {isGrowing && currentDay > 0 && (
            <div>
              <dt>Umur</dt>
              <dd>Hari ke-{currentDay}</dd>
            </div>
          )}
          <div>
            <dt>{isGrowing ? "Progres" : "Tugas selesai"}</dt>
            <dd>{isGrowing ? `${done}/${total} tugas (${percent}%)` : `${done} tugas`}</dd>
          </div>
        </dl>
        {isGrowing && (
          <div className="progress">
            <div className="progress-bar" style={{ width: `${percent}%` }} />
          </div>
        )}
        {plant.risk_acknowledged && (
          <p className="small muted">⚠️ Ditanam dengan risiko: AI menilai tanaman ini kurang cocok dengan kondisimu.</p>
        )}
        {plant.care_journey_json?.is_fallback && (
          <p className="small muted">ℹ️ Jadwal ini memakai template standar karena AI tidak tersedia saat dibuat.</p>
        )}
      </header>

      <StatusSection plant={plant} onChanged={load} part="lesson" />

      <nav className="tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={activeTab === tab.id ? "tab tab-active" : "tab"}
            onClick={() => setSearchParams({ tab: tab.id }, { replace: true })}
          >
            {tab.label}
            {tab.id === "jurnal" && journal.length > 0 && <span className="tab-count">{journal.length}</span>}
            {tab.id === "evaluasi" && pendingDecision && <span className="tab-dot" aria-label="Perlu keputusan" />}
          </button>
        ))}
      </nav>

      {activeTab === "jadwal" && (
        <TaskSchedule tasks={tasks} today={today} editable={isGrowing} onTaskUpdated={handleTaskUpdated} />
      )}
      {activeTab === "fase" && (
        <section className="card stack">
          <h2>Fase pertumbuhan</h2>
          <JourneyPhases journey={plant.care_journey_json} currentDay={isGrowing ? currentDay : null} />
        </section>
      )}
      {activeTab === "jurnal" && (
        <JournalSection plantId={plant.id} journal={journal} editable={isGrowing} onChanged={load} />
      )}
      {activeTab === "evaluasi" && (
        <EvaluationSection plantId={plant.id} evaluations={evaluations} editable={isGrowing} onChanged={load} />
      )}

      <StatusSection plant={plant} onChanged={load} part="manage" />
    </div>
  );
}
