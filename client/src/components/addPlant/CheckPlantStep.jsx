// ✅ SELESAI — Flow 4: pengguna mengetik nama tanaman, AI mengecek kecocokan.
//
// Respons POST /api/ai/check-plant:
//   { recognized, normalized_name, plant_type, suitable, reason, alternatives: [{ name, reason }] }
//
// Tiga kemungkinan hasil:
//   - recognized = false → minta pengguna memperjelas nama (tetap di form)
//   - suitable = true    → lanjut buat jadwal
//   - suitable = false   → tampilkan alasan + 3 alternatif:
//       a) tetap lanjut dengan risiko, b) pilih alternatif, c) ganti tanaman
import { useRef, useState } from "react";
import { api } from "../../services/api";
import FormField from "../FormField";
import LoadingSpinner from "../LoadingSpinner";
import ErrorMessage from "../ErrorMessage";
import AiNotice from "../AiNotice";
import { PLANT_TYPE_LABELS } from "../../constants";

export default function CheckPlantStep({ plantingLocation, onChoose, onBack }) {
  const [plantName, setPlantName] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  async function handleCheck(event) {
    event.preventDefault();
    if (!plantName.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await api.post("/ai/check-plant", {
        plant_name: plantName,
        planting_location: plantingLocation,
      });
      setResult(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }

  // "Ganti tanaman" → kosongkan hasil dan fokus ke input lagi
  function changePlant() {
    setResult(null);
    setPlantName("");
    inputRef.current?.focus();
  }

  return (
    <div className="stack">
      <form className="card stack" onSubmit={handleCheck}>
        <FormField label="Nama tanaman" hint='Contoh: "cabai rawit", "lidah buaya", "monstera"'>
          <input
            ref={inputRef}
            value={plantName}
            maxLength={100}
            onChange={(e) => setPlantName(e.target.value)}
            disabled={loading}
          />
        </FormField>

        {loading && <LoadingSpinner label="AI sedang mengecek tanamanmu..." />}
        <ErrorMessage error={error} onRetry={plantName.trim() ? () => handleCheck({ preventDefault() {} }) : undefined} />

        <div className="row-between">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            ← Kembali
          </button>
          <button type="submit" className="btn btn-primary" disabled={!plantName.trim() || loading}>
            Cek kecocokan
          </button>
        </div>
      </form>

      {result && !result.recognized && (
        <div className="card stack">
          <AiNotice />
          <div className="alert alert-warning">🤔 {result.reason}</div>
          <p className="muted small">
            Coba tulis nama yang lebih umum, misalnya "cabai rawit" atau "lidah buaya".
          </p>
        </div>
      )}

      {result?.recognized && result.suitable && (
        <div className="card stack">
          <AiNotice />
          <div className="result-head">
            <span className="result-icon ok" aria-hidden="true">✓</span>
            <div>
              <h2>{result.normalized_name} cocok untukmu</h2>
              <p className="small muted">{PLANT_TYPE_LABELS[result.plant_type]}</p>
            </div>
          </div>
          <p>{result.reason}</p>
          <div className="row-between">
            <button type="button" className="btn btn-ghost" onClick={changePlant}>
              Ganti tanaman
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onChoose({ name: result.normalized_name, plant_type: result.plant_type })}
            >
              Lanjut buat jadwal →
            </button>
          </div>
        </div>
      )}

      {result?.recognized && !result.suitable && (
        <div className="card stack">
          <AiNotice />
          <div className="result-head">
            <span className="result-icon warn" aria-hidden="true">!</span>
            <div>
              <h2>{result.normalized_name} kurang cocok</h2>
              <p className="small muted">{PLANT_TYPE_LABELS[result.plant_type]}</p>
            </div>
          </div>
          <p>{result.reason}</p>

          <p className="field-label">Alternatif yang lebih cocok</p>
          <div className="alt-list">
            {result.alternatives.map((alt) => (
              <button
                key={alt.name}
                type="button"
                className="choice"
                onClick={() => onChoose({ name: alt.name })}
              >
                <strong>{alt.name}</strong>
                <span className="small muted">{alt.reason}</span>
              </button>
            ))}
          </div>

          <div className="row-between">
            <button type="button" className="btn btn-ghost" onClick={changePlant}>
              Ganti tanaman
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                onChoose({
                  name: result.normalized_name,
                  plant_type: result.plant_type,
                  risk_note: result.reason,
                })
              }
            >
              Tetap tanam {result.normalized_name} (dengan risiko)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
