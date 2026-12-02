// Jurnal tanaman (Flow 7): catatan kondisi + foto opsional + tanda "ada masalah".
// Jika ada masalah, backend langsung meminta saran AI dan menyimpannya di entri jurnal.
import { useRef, useState } from "react";
import { api, photoUrl } from "../../services/api";
import FormField from "../FormField";
import ErrorMessage from "../ErrorMessage";
import LoadingSpinner from "../LoadingSpinner";
import AiNotice from "../AiNotice";
import { URGENCY_LABELS } from "../../constants";
import { formatDateTime } from "../../utils/format";

const MAX_PHOTO_MB = 3;

export default function JournalSection({ plantId, journal, editable, onChanged }) {
  const [note, setNote] = useState("");
  const [hasProblem, setHasProblem] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const fileRef = useRef(null);

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    setError(null);
    if (!file) return clearPhoto();
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      setError(`Ukuran foto maksimal ${MAX_PHOTO_MB} MB.`);
      return clearPhoto();
    }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function clearPhoto() {
    setPhoto(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!note.trim()) return setError("Catatan wajib diisi.");
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      // Upload foto memakai FormData, bukan JSON
      const form = new FormData();
      form.append("note", note);
      form.append("has_problem", String(hasProblem));
      if (photo) form.append("photo", photo);
      const data = await api.upload(`/plants/${plantId}/journal`, form);

      setNote("");
      setHasProblem(false);
      clearPhoto();
      if (data.ai_error) {
        setNotice(`Catatan tersimpan, tetapi saran AI gagal dibuat: ${data.ai_error.message}`);
      }
      await onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="stack">
      {editable && (
        <form className="card stack" onSubmit={handleSubmit}>
          <h2>Tulis jurnal hari ini</h2>
          <FormField label="Bagaimana kondisi tanamanmu?" hint='Contoh: "Daun bawah mulai menguning, tanah masih basah"'>
            <textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
          </FormField>

          <div className="grid-2">
            <FormField label="Foto (opsional)" hint={`JPG, PNG, atau WEBP, maksimal ${MAX_PHOTO_MB} MB`}>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} />
            </FormField>
            {preview && (
              <div className="photo-preview">
                <img src={preview} alt="Pratinjau foto" />
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearPhoto}>
                  Hapus foto
                </button>
              </div>
            )}
          </div>

          <label className="checkbox">
            <input type="checkbox" checked={hasProblem} onChange={(e) => setHasProblem(e.target.checked)} />
            <span>
              <strong>Ada masalah</strong>
              <span className="small muted"> — AI akan memberi saran penanganan berdasarkan catatanmu</span>
            </span>
          </label>

          {saving && (
            <LoadingSpinner label={hasProblem ? "Menyimpan dan meminta saran AI..." : "Menyimpan..."} />
          )}
          <ErrorMessage error={error} />
          {notice && <div className="alert alert-warning">{notice}</div>}

          <button type="submit" className="btn btn-primary" disabled={saving || !note.trim()}>
            Simpan catatan
          </button>
        </form>
      )}

      {journal.length === 0 ? (
        <p className="card empty">Belum ada catatan jurnal.</p>
      ) : (
        journal.map((entry) => (
          <JournalEntry key={entry.id} entry={entry} plantId={plantId} editable={editable} onChanged={onChanged} />
        ))
      )}
    </section>
  );
}

function JournalEntry({ entry, plantId, editable, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function retryAdvice() {
    setBusy(true);
    setError(null);
    try {
      await api.post("/ai/advice", { journal_id: entry.id });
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
      await api.delete(`/plants/${plantId}/journal/${entry.id}`);
      await onChanged();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  const advice = entry.ai_advice;

  return (
    <article className={`card journal-entry ${entry.has_problem ? "journal-problem" : ""}`}>
      <div className="row-between">
        <span className="small muted">{formatDateTime(entry.created_at)}</span>
        {entry.has_problem && <span className="badge badge-failed">Ada masalah</span>}
      </div>
      <p className="journal-note">{entry.note}</p>
      {entry.photo_path && (
        <a href={photoUrl(entry.photo_path)} target="_blank" rel="noreferrer" className="journal-photo">
          <img src={photoUrl(entry.photo_path)} alt="Foto tanaman" loading="lazy" />
        </a>
      )}

      {entry.has_problem && advice && (
        <div className="advice stack-sm">
          <div className="row-between">
            <strong>Saran penanganan</strong>
            <span className={`badge badge-urgency-${advice.urgency}`}>{URGENCY_LABELS[advice.urgency]}</span>
          </div>
          {advice.possible_causes.length > 0 && (
            <p className="small">
              <span className="muted">Kemungkinan penyebab:</span> {advice.possible_causes.join("; ")}
            </p>
          )}
          <ol className="advice-list">
            {advice.advice.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ol>
          <AiNotice />
        </div>
      )}

      {entry.has_problem && !advice && editable && (
        <div className="row-between">
          <span className="small muted">Saran AI belum tersedia.</span>
          <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={retryAdvice}>
            {busy ? "Meminta saran..." : "Minta saran AI"}
          </button>
        </div>
      )}

      <ErrorMessage error={error} />

      {editable && (
        <div className="journal-actions">
          {confirmDelete ? (
            <>
              <span className="small">Hapus catatan ini?</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(false)}>
                Batal
              </button>
              <button type="button" className="btn btn-danger btn-sm" disabled={busy} onClick={handleDelete}>
                Ya, hapus
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(true)}>
              Hapus
            </button>
          )}
        </div>
      )}
    </article>
  );
}
