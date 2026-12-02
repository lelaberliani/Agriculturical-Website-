// Kartu ringkas satu tanaman di dashboard.
// props.plant = baris dari GET /api/plants:
//   { id, plant_name, plant_type, nickname, planting_location, status, start_date,
//     total_tasks, done_tasks, evaluation_due }
import { Link } from "react-router";
import { PLANT_TYPE_LABELS, PLANT_STATUS_LABELS } from "../constants";
import { formatDate } from "../utils/format";

const TYPE_ICONS = { sayur: "🥬", buah: "🍓", herbal: "🌿", hias: "🪴", lainnya: "🌱" };

export default function PlantCard({ plant }) {
  const total = Number(plant.total_tasks) || 0;
  const done = Number(plant.done_tasks) || 0;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Link to={`/plants/${plant.id}`} className="card plant-card">
      <div className="plant-card-head">
        <div className="plant-card-title">
          <span className="plant-icon" aria-hidden="true">
            {TYPE_ICONS[plant.plant_type] ?? "🌱"}
          </span>
          <div>
            <h3>{plant.nickname || plant.plant_name}</h3>
            <p className="small muted">
              {plant.plant_name} · {PLANT_TYPE_LABELS[plant.plant_type] ?? "Tanaman"}
            </p>
          </div>
        </div>
      </div>
      <p className="small muted">
        📍 {plant.planting_location} · mulai {formatDate(plant.start_date, { withWeekday: false })}
      </p>
      <div className="progress" aria-label={`Progres ${percent}%`}>
        <div className="progress-bar" style={{ width: `${percent}%` }} />
      </div>
      <div className="plant-card-foot">
        <span className="small muted">
          {done} dari {total} tugas selesai ({percent}%)
        </span>
        <span className="plant-card-badges">
          <span className={`badge badge-${plant.status}`}>{PLANT_STATUS_LABELS[plant.status]}</span>
          {plant.evaluation_due && <span className="badge badge-sedang">Perlu evaluasi</span>}
        </span>
      </div>
    </Link>
  );
}
