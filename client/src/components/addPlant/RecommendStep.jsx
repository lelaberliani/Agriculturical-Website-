// ✅ SELESAI — Flow 5: rekomendasi tanaman. Contoh lengkap pemanggilan fitur AI dari frontend:
// loading → panggil API → tampilkan hasil + label AI → tangani gagal dengan tombol coba lagi.
// Jadikan contoh untuk CheckPlantStep.jsx.
import { useState } from "react";
import { api } from "../../services/api";
import LoadingSpinner from "../LoadingSpinner";
import ErrorMessage from "../ErrorMessage";
import AiNotice from "../AiNotice";
import {
  GOAL_OPTIONS,
  PATIENCE_OPTIONS,
  CARE_LEVEL_OPTIONS,
  DIFFICULTY_LABELS,
  PLANT_TYPE_LABELS,
} from "../../constants";

export default function RecommendStep({ plantingLocation, onChoose, onBack }) {
  const [preferences, setPreferences] = useState({ goal: "", patience: "", care_level: "" });
  const [results, setResults] = useState(null);
  const [rejected, setRejected] = useState([]); // nama tanaman yang sudah ditolak
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const ready = preferences.goal && preferences.patience && preferences.care_level;

  async function fetchRecommendations(rejectedNames = rejected) {
    setLoading(true);
    setError(null);
    try {
      const data = await api.post("/ai/recommend", {
        planting_location: plantingLocation,
        preferences,
        rejected: rejectedNames,
      });
      setResults(data.recommendations);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }

  // Flow 5: "Tidak, minta opsi lain" → kirim ulang beserta daftar yang ditolak
  function askForOthers() {
    const nextRejected = [...rejected, ...results.map((r) => r.name)];
    setRejected(nextRejected);
    fetchRecommendations(nextRejected);
  }

  function changePreferences() {
    setResults(null);
    setRejected([]);
  }

  // --- Tampilan 1: form preferensi ---
  if (!results) {
    return (
      <div className="card stack">
        <ChipGroup
          label="Tujuan menanam"
          options={GOAL_OPTIONS}
          value={preferences.goal}
          onChange={(goal) => setPreferences((p) => ({ ...p, goal }))}
        />
        <ChipGroup
          label="Seberapa sabar menunggu hasil?"
          options={PATIENCE_OPTIONS}
          value={preferences.patience}
          onChange={(patience) => setPreferences((p) => ({ ...p, patience }))}
        />
        <ChipGroup
          label="Tingkat perawatan yang diinginkan"
          options={CARE_LEVEL_OPTIONS}
          value={preferences.care_level}
          onChange={(care_level) => setPreferences((p) => ({ ...p, care_level }))}
        />

        {loading && <LoadingSpinner label="AI sedang memilih tanaman untukmu..." />}
        <ErrorMessage error={error} onRetry={ready ? () => fetchRecommendations() : undefined} />

        <div className="row-between">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            ← Kembali
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!ready || loading}
            onClick={() => fetchRecommendations()}
          >
            Cari rekomendasi
          </button>
        </div>
      </div>
    );
  }

  // --- Tampilan 2: tiga kartu rekomendasi ---
  return (
    <div className="stack">
      <AiNotice />
      <div className="grid-cards">
        {results.map((plant) => (
          <article key={plant.name} className="card recommendation">
            <div className="row-between">
              <h3>{plant.name}</h3>
              <span className={`badge badge-${plant.difficulty}`}>
                {DIFFICULTY_LABELS[plant.difficulty]}
              </span>
            </div>
            <p className="small muted">{PLANT_TYPE_LABELS[plant.plant_type]}</p>
            <p>{plant.reason}</p>
            <dl className="facts">
              {plant.harvest_time && (
                <>
                  <dt>Panen</dt>
                  <dd>{plant.harvest_time}</dd>
                </>
              )}
              <dt>Biaya awal</dt>
              <dd>{plant.estimated_cost || "-"}</dd>
            </dl>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => onChoose({ name: plant.name, plant_type: plant.plant_type })}
            >
              Pilih {plant.name}
            </button>
          </article>
        ))}
      </div>

      {loading && <LoadingSpinner label="Mencari opsi lain..." />}
      <ErrorMessage error={error} />

      <div className="row-between">
        <button type="button" className="btn btn-ghost" onClick={changePreferences}>
          Ubah preferensi
        </button>
        <button type="button" className="btn btn-secondary" disabled={loading} onClick={askForOthers}>
          Belum ada yang cocok, minta opsi lain
        </button>
      </div>
    </div>
  );
}

// Pilihan berbentuk tombol "chip" (lebih mudah disentuh di HP daripada dropdown)
function ChipGroup({ label, options, value, onChange }) {
  return (
    <fieldset className="chip-group">
      <legend className="field-label">{label}</legend>
      <div className="chips">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={value === option.value ? "chip chip-active" : "chip"}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
