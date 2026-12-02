// Evaluasi berkala (Flow 8): AI meringkas progres dan mengusulkan perubahan frekuensi tugas.
// Pengguna memutuskan: terima (jadwal mendatang diperbarui) atau tolak (jadwal tetap).
import { useState } from "react";
import { api } from "../../services/api";
import ErrorMessage from "../ErrorMessage";
import LoadingSpinner from "../LoadingSpinner";
import AiNotice from "../AiNotice";
import { formatDateTime, frequencyLabel } from "../../utils/format";

export default function EvaluationSection({ plantId, evaluations, editable, onChanged }) {
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  async function runEvaluation() {
    setRunning(true);
    setError(null);
    try {
      await api.post(`/ai/evaluate/${plantId}`);
      await onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="stack">
      {editable && (
        <div className="card stack">
          <h2>Evaluasi perkembangan</h2>
          <p className="muted">
            AI membaca riwayat tugas dan jurnal sejak evaluasi terakhir, lalu memberi ringkasan dan usulan
            penyesuaian jadwal. Disarankan seminggu sekali.
          </p>
          {running && <LoadingSpinner label="AI sedang mengevaluasi tanamanmu..." />}
          <ErrorMessage error={error} onRetry={runEvaluation} />
          <button type="button" className="btn btn-primary" disabled={running} onClick={runEvaluation}>
            Evaluasi sekarang
          </button>
        </div>
      )}

      {evaluations.length === 0 ? (
        <p className="card empty">Belum ada evaluasi.</p>
      ) : (
        evaluations.map((evaluation) => (
          <EvaluationCard
            key={evaluation.id}
            plantId={plantId}
            evaluation={evaluation}
            editable={editable}
            onChanged={onChanged}
          />
        ))
      )}
    </section>
  );
}

function EvaluationCard({ plantId, evaluation, editable, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function decide(accept) {
    setBusy(true);
    setError(null);
    try {
      const data = await api.post(`/plants/${plantId}/evaluations/${evaluation.id}/decision`, { accept });
      setResult(accept ? `Jadwal diperbarui (${data.updated_tasks} tugas mendatang dijadwalkan ulang).` : null);
      await onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  const changes = evaluation.suggested_changes;
  const pending = evaluation.accepted === null;

  return (
    <article className="card stack-sm">
      <div className="row-between">
        <span className="small muted">{formatDateTime(evaluation.created_at)}</span>
        {changes.length > 0 && (
          <span className={`badge ${pending ? "badge-sedang" : evaluation.accepted ? "badge-growing" : "badge-muted"}`}>
            {pending ? "Menunggu keputusan" : evaluation.accepted ? "Usulan diterima" : "Usulan ditolak"}
          </span>
        )}
      </div>
      <p>{evaluation.summary}</p>

      {changes.length === 0 ? (
        <p className="small muted">✓ Jadwal sudah sesuai, tidak ada usulan perubahan.</p>
      ) : (
        <>
          <p className="field-label">Usulan perubahan jadwal</p>
          <ul className="change-list">
            {changes.map((c, i) => (
              <li key={i}>
                <strong>{c.task_title}</strong> → {frequencyLabel(c.new_frequency_days).toLowerCase()}
                <p className="small muted">{c.reason}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      <AiNotice />
      <ErrorMessage error={error} />
      {result && <div className="alert alert-success">{result}</div>}

      {pending && editable && changes.length > 0 && (
        <div className="button-row">
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => decide(false)}>
            Tolak, jadwal tetap
          </button>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => decide(true)}>
            {busy ? "Memproses..." : "Terima usulan"}
          </button>
        </div>
      )}
    </article>
  );
}
