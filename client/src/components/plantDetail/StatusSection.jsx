// Status dan arsip tanaman (Flow 8). Dipakai dua kali di PlantDetail: part="lesson" dan part="manage".
// - Tanaman masih tumbuh: tombol "Tandai selesai" / "Tandai gagal" (dengan konfirmasi)
// - Tanaman sudah diarsipkan: tampilkan ringkasan pelajaran dari AI + ajakan menanam lagi
// - Selalu ada opsi hapus tanaman
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { api } from "../../services/api";
import ErrorMessage from "../ErrorMessage";
import LoadingSpinner from "../LoadingSpinner";
import AiNotice from "../AiNotice";

export default function StatusSection({ plant, onChanged, part = "manage" }) {
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(null); // "completed" | "failed" | "delete" | null
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const isGrowing = plant.status === "growing";
  const isHias = plant.plant_type === "hias";
  const lesson = typeof plant.lesson_summary === "object" ? plant.lesson_summary : null;

  async function changeStatus(status) {
    setBusy(true);
    setError(null);
    try {
      const data = await api.patch(`/plants/${plant.id}/status`, { status });
      if (data.ai_error) setError(`Status tersimpan, tetapi ringkasan pelajaran gagal dibuat: ${data.ai_error.message}`);
      setConfirm(null);
      await onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function regenerateLesson() {
    setBusy(true);
    setError(null);
    try {
      await api.post(`/plants/${plant.id}/lesson`);
      await onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await api.delete(`/plants/${plant.id}`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  // part="lesson": kartu ringkasan pelajaran (ditampilkan di atas untuk tanaman yang diarsipkan)
  if (part === "lesson") {
    if (isGrowing) return null;
    return (
        <div className="card stack lesson">
          <h2>{plant.status === "completed" ? "🎉 Perjalanan selesai" : "🍂 Pelajaran dari tanaman ini"}</h2>
          {lesson ? (
            <>
              <p>{lesson.summary}</p>
              <div className="grid-2">
                {lesson.went_well?.length > 0 && (
                  <div>
                    <p className="field-label">Yang sudah baik</p>
                    <ul>{lesson.went_well.map((x, i) => <li key={i}>{x}</li>)}</ul>
                  </div>
                )}
                {lesson.to_improve?.length > 0 && (
                  <div>
                    <p className="field-label">Untuk tanam berikutnya</p>
                    <ul>{lesson.to_improve.map((x, i) => <li key={i}>{x}</li>)}</ul>
                  </div>
                )}
              </div>
              {lesson.next_suggestion && <p className="alert alert-info">👉 {lesson.next_suggestion}</p>}
              <AiNotice />
            </>
          ) : (
            <div className="row-between">
              <span className="muted">Ringkasan pelajaran belum tersedia.</span>
              <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={regenerateLesson}>
                {busy ? "Membuat..." : "Buat ringkasan dengan AI"}
              </button>
            </div>
          )}
          {busy && <LoadingSpinner label="AI sedang merangkum perjalanan tanamanmu..." />}
          <ErrorMessage error={error} />
          <Link to="/plants/new" className="btn btn-primary">
            Tanam lagi
          </Link>
        </div>
    );
  }

  return (
    <section className="stack">
      <div className="card stack-sm">
        <h2>Kelola tanaman</h2>
        {confirm === null && (
          <div className="button-row start">
            {isGrowing && (
              <>
                <button type="button" className="btn btn-secondary" onClick={() => setConfirm("completed")}>
                  {isHias ? "✓ Tandai perjalanan selesai" : "✓ Tandai sudah panen"}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirm("failed")}>
                  Tandai gagal / mati
                </button>
              </>
            )}
            <button type="button" className="btn btn-ghost danger-text" onClick={() => setConfirm("delete")}>
              Hapus tanaman
            </button>
          </div>
        )}

        {confirm && (
          <div className="confirm-box stack-sm">
            <p>
              {confirm === "completed" &&
                "Tanaman akan diarsipkan, tugas mendatang dihapus, dan AI membuat ringkasan pelajaran. Lanjutkan?"}
              {confirm === "failed" &&
                "Tidak apa-apa, ini bagian dari belajar. Tanaman akan diarsipkan dan AI membuat ringkasan pelajaran. Lanjutkan?"}
              {confirm === "delete" &&
                "Tanaman beserta semua tugas, jurnal, foto, dan evaluasinya akan dihapus permanen. Lanjutkan?"}
            </p>
            {busy && confirm !== "delete" && <LoadingSpinner label="Mengarsipkan dan membuat ringkasan..." />}
            <div className="button-row start">
              <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => setConfirm(null)}>
                Batal
              </button>
              <button
                type="button"
                className={confirm === "delete" ? "btn btn-danger" : "btn btn-primary"}
                disabled={busy}
                onClick={() => (confirm === "delete" ? handleDelete() : changeStatus(confirm))}
              >
                {confirm === "delete" ? "Ya, hapus" : "Ya, arsipkan"}
              </button>
            </div>
          </div>
        )}
        <ErrorMessage error={error} />
      </div>
    </section>
  );
}
