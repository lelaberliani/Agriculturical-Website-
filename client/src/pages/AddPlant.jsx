// Alur tambah tanaman (Flow 4, 5, 6) dibagi menjadi beberapa langkah:
//   "start"     → pilih lokasi tanam dan jalur                           ✅
//   "recommend" → jalur "belum punya pilihan" (RecommendStep)            ✅
//   "check"     → jalur "sudah punya pilihan" (CheckPlantStep)           ✅
//   "journey"   → pratinjau care journey lalu simpan (CareJourneyStep)   ✅
import { useEffect, useState } from "react";
import { api } from "../services/api";
import FormField from "../components/FormField";
import RecommendStep from "../components/addPlant/RecommendStep";
import CheckPlantStep from "../components/addPlant/CheckPlantStep";
import CareJourneyStep from "../components/addPlant/CareJourneyStep";

export default function AddPlant() {
  const [step, setStep] = useState("start");
  const [plantingLocation, setPlantingLocation] = useState("");
  // Tanaman yang dipilih: { name, plant_type, risk_note? }
  const [selectedPlant, setSelectedPlant] = useState(null);

  // Lokasi tanam default diambil dari profil (Flow 4, langkah pertama)
  useEffect(() => {
    api
      .get("/profile")
      .then(({ profile }) => setPlantingLocation((current) => current || profile?.location || ""))
      .catch(() => {});
  }, []);

  function handlePlantChosen(plant) {
    setSelectedPlant(plant);
    setStep("journey");
  }

  return (
    <div className="narrow stack-lg">
      <header className="page-header">
        <p className="eyebrow">Tambah tanaman</p>
        <h1>{STEP_TITLES[step]}</h1>
      </header>

      {step === "start" && (
        <div className="card stack">
          <FormField
            label="Di mana tanaman ini akan ditanam?"
            hint="Default dari profilmu. Ubah jika tanaman ini di tempat lain."
          >
            <input value={plantingLocation} onChange={(e) => setPlantingLocation(e.target.value)} />
          </FormField>

          <p className="field-label">Sudah punya tanaman incaran?</p>
          <div className="choice-grid">
            <button type="button" className="choice" onClick={() => setStep("check")}>
              <strong>Sudah</strong>
              <span className="muted small">Aku tahu mau menanam apa, cek dulu cocok atau tidak.</span>
            </button>
            <button type="button" className="choice" onClick={() => setStep("recommend")}>
              <strong>Belum</strong>
              <span className="muted small">Bantu aku memilih tanaman yang cocok.</span>
            </button>
          </div>
        </div>
      )}

      {step === "recommend" && (
        <RecommendStep
          plantingLocation={plantingLocation}
          onChoose={handlePlantChosen}
          onBack={() => setStep("start")}
        />
      )}

      {step === "check" && (
        <CheckPlantStep
          plantingLocation={plantingLocation}
          onChoose={handlePlantChosen}
          onBack={() => setStep("start")}
        />
      )}

      {step === "journey" && selectedPlant && (
        <CareJourneyStep
          plant={selectedPlant}
          plantingLocation={plantingLocation}
          onBack={() => setStep("start")}
        />
      )}
    </div>
  );
}

const STEP_TITLES = {
  start: "Mulai dari mana?",
  recommend: "Cari tanaman yang cocok",
  check: "Cek tanaman pilihanmu",
  journey: "Jadwal perawatan",
};
