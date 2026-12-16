// Kartu ringkas satu tanaman di dashboard.
// props.plant = baris dari GET /api/plants:
//   { id, plant_name, plant_type, nickname, planting_location, status, start_date,
//     total_tasks, done_tasks, evaluation_due }
import { Link } from "react-router";
import { PLANT_TYPE_LABELS, PLANT_STATUS_LABELS } from "../constants";
import { formatDate } from "../utils/format";

const TYPE_VISUALS = {
  sayur: { emoji: "🥬", bg: "#e6f1e4" },
  buah: { emoji: "🍓", bg: "#fbece7" },
  herbal: { emoji: "🌿", bg: "#e7f0e2" },
  hias: { emoji: "🪴", bg: "#f3efe6" },
  lainnya: { emoji: "🌱", bg: "#e7f0e2" },
};

export default function PlantCard({ plant }) {
  const total = Number(plant.total_tasks) || 0;
  const done = Number(plant.done_tasks) || 0;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const visual = TYPE_VISUALS[plant.plant_type] ?? TYPE_VISUALS.lainnya;

  return (
    <Link to={`/plants/${plant.id}`} className="plant-card">
      <div className="plant-card-head">
        <div className="plant-card-title">
          <span
            className="plant-icon"
            style={{ background: visual.bg }}
            aria-hidden="true"
          >
            {plant.photo_url ? (
              <img src={plant.photo_url} alt={plant.nickname || plant.plant_name} />
            ) : (
              visual.emoji
            )}
          </span>

          <div className="stack-sm" style={{ gap: "0.25rem", minWidth: 0 }}>
            <h3 style={{ fontSize: "1.02rem" }}>
              {plant.nickname || plant.plant_name}
            </h3>

            <p className="small muted">
              {plant.plant_name} · {PLANT_TYPE_LABELS[plant.plant_type] ?? "Tanaman"}
            </p>

            <div className="plant-card-badges" style={{ marginTop: "0.15rem" }}>
              {plant.evaluation_due ? (
                <span className="badge badge-failed">Perlu evaluasi ⚠️</span>
              ) : plant.status === "growing" ? (
                <span className="badge badge-growing">
                  Sehat · {PLANT_STATUS_LABELS[plant.status]}
                </span>
              ) : (
                <span className={`badge badge-${plant.status}`}>
                  {PLANT_STATUS_LABELS[plant.status]}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progres Perawatan */}
      <div className="stack-sm" style={{ gap: "0.35rem" }}>
        <div className="row-between" style={{ fontSize: "0.8rem" }}>
          <span className="muted">Progres perawatan</span>
          <span style={{ fontWeight: 600, color: "var(--green-900)" }}>
            {percent}%
          </span>
        </div>
        <div className="progress" aria-label={`Progres ${percent}%`}>
          <div className="progress-bar" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* Metadata Bawah */}
      <div className="plant-card-foot">
        <div
          className="row-between small muted"
          style={{ gap: "0.5rem", fontSize: "0.8rem" }}
        >
          <span>📍 {plant.planting_location}</span>
          <span>
            🌱 {done}/{total} tugas · {formatDate(plant.start_date, { withWeekday: false })}
          </span>
        </div>
      </div>
    </Link>
  );
}