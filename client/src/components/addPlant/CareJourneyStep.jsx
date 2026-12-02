// ✅ SELESAI — Flow 6: pratinjau care journey, atur nama panggilan dan tanggal mulai, lalu simpan.
//   1. POST /api/ai/care-journey → pratinjau (belum disimpan)
//   2. Pengguna bisa: minta buat ulang (dengan catatan), batal, atau simpan
//   3. Simpan → POST /api/plants → backend mengubah fase menjadi tugas bertanggal
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../services/api";
import FormField from "../FormField";
import LoadingSpinner from "../LoadingSpinner";
import ErrorMessage from "../ErrorMessage";
import AiNotice from "../AiNotice";
import JourneyPhases from "../JourneyPhases";
import { PLANT_TYPE_LABELS } from "../../constants";
import { todayLocalString } from "../../utils/format";

export default function CareJourneyStep({ plant, plantingLocation, onBack }) {
  const navigate = useNavigate();
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [nickname, setNickname] = useState("");
  const [startDate, setStartDate] = useState(todayLocalString());
  const [showRevision, setShowRevision] = useState(false);
  const [revisionNote, setRevisionNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  async function generate(note) {
    setLoading(true);
    setError(null);
    try {
      const data = await api.post("/ai/care-journey", {
        plant_name: plant.name,
        plant_type: plant.plant_type,
        planting_location: plantingLocation,
        risk_note: plant.risk_note,
        revision_note: note,
      });
      setJourney(data.journey);
      setShowRevision(false);
      setRevisionNote("");
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }

  // Buat pratinjau sekali saat langkah ini muncul
  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      const data = await api.post("/plants", {
        plant_name: plant.name,
        plant_type: journey.plant_type,
        nickname: nickname.trim() || null,
        planting_location: plantingLocation,
        start_date: startDate,
        risk_acknowledged: Boolean(plant.risk_note),
        journey,
      });
      navigate(`/plants/${data.plant.id}`, { replace: true, state: { justCreated: true } });
    } catch (err) {
      setSaveError(err);
      setSaving(false);
    }
  }

  const totalDays = journey?.phases.reduce((sum, p) => sum + p.duration_days, 0) ?? 0;

  return (
    <div className="stack">
      <div className="card row-between">
        <div>
          <p className="muted small">Tanaman terpilih</p>
          <h2>{plant.name}</h2>
          {journey && <p className="small muted">{PLANT_TYPE_LABELS[journey.plant_type]}</p>}
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack} disabled={saving}>
          Ganti tanaman
        </button>
        {plant.risk_note && <p className="alert alert-warning full">⚠️ {plant.risk_note}</p>}
      </div>

      {loading && <LoadingSpinner label="AI sedang menyusun jadwal perawatan..." />}
      <ErrorMessage error={error} onRetry={() => generate(revisionNote)} />

      {journey && !loading && (
        <>
          <div className="card stack">
            <div className="row-between">
              <h2>Pratinjau jadwal</h2>
              <span className="muted small">
                {journey.phases.length} fase · {totalDays} hari
              </span>
            </div>
            <AiNotice fallback={journey.is_fallback} />
            <JourneyPhases journey={journey} />
          </div>

          <div className="card stack">
            <h2>Atur tanamanmu</h2>
            <div className="grid-2">
              <FormField label="Nama panggilan (opsional)" hint={`Contoh: "${plant.name} Balkon"`}>
                <input value={nickname} maxLength={100} onChange={(e) => setNickname(e.target.value)} />
              </FormField>
              <FormField label="Tanggal mulai" hint="Paling lambat 7 hari lalu">
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </FormField>
            </div>

            {showRevision && (
              <FormField
                label="Apa yang ingin diubah?"
                hint='Contoh: "tugasnya dikurangi", "saya hanya bisa merawat di akhir pekan"'
              >
                <textarea
                  rows={3}
                  maxLength={500}
                  value={revisionNote}
                  onChange={(e) => setRevisionNote(e.target.value)}
                />
              </FormField>
            )}

            <ErrorMessage error={saveError} />

            <div className="button-row">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={saving}
                onClick={() => navigate("/dashboard")}
              >
                Batal
              </button>
              {showRevision ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={!revisionNote.trim() || loading}
                  onClick={() => generate(revisionNote)}
                >
                  Buat ulang jadwal
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={saving}
                  onClick={() => setShowRevision(true)}
                >
                  Minta buat ulang
                </button>
              )}
              <button type="button" className="btn btn-primary" disabled={saving} onClick={handleSave}>
                {saving ? "Menyimpan..." : "Simpan dan mulai merawat"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
