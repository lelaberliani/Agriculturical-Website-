// ✅ SELESAI — form profil berkebun (Flow 2), juga dipakai untuk mengedit profil (menu Profil).
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import {
  LAND_TYPE_OPTIONS,
  SUNLIGHT_OPTIONS,
  FREE_TIME_OPTIONS,
  EXPERIENCE_OPTIONS,
  BUDGET_OPTIONS,
} from "../constants";

const EMPTY_PROFILE = {
  location: "",
  land_type: "",
  sunlight: "",
  free_time: "",
  experience_level: "",
  budget: "",
};

// Daftar pilihan per field, supaya JSX tidak berulang-ulang
const SELECT_FIELDS = [
  { name: "land_type", label: "Jenis lahan", options: LAND_TYPE_OPTIONS },
  { name: "sunlight", label: "Paparan matahari per hari", options: SUNLIGHT_OPTIONS },
  { name: "free_time", label: "Waktu luang untuk merawat", options: FREE_TIME_OPTIONS },
  { name: "experience_level", label: "Pengalaman berkebun", options: EXPERIENCE_OPTIONS },
  { name: "budget", label: "Budget awal", options: BUDGET_OPTIONS },
];

export default function Onboarding() {
  const { user, markProfileComplete } = useAuth();
  const navigate = useNavigate();
  const isEditing = user?.hasProfile;

  const [form, setForm] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(isEditing);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Mode edit: isi form dengan profil yang sudah ada
  useEffect(() => {
    if (!isEditing) return;
    api
      .get("/profile")
      .then(({ profile }) => {
        if (profile) setForm((current) => ({ ...current, ...pickProfileFields(profile) }));
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [isEditing]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    // Validasi ringan di frontend (Flow 2: tandai field yang kosong).
    // Backend tetap memvalidasi ulang.
    const missing = {};
    for (const [key, value] of Object.entries(form)) {
      if (!String(value).trim()) missing[key] = "Wajib diisi.";
    }
    if (Object.keys(missing).length > 0) {
      setFieldErrors(missing);
      return;
    }

    setSubmitting(true);
    try {
      await api.put("/profile", form);
      markProfileComplete();
      navigate("/dashboard");
    } catch (err) {
      setError(err);
      setFieldErrors(err.details ?? {});
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingSpinner label="Memuat profil..." />;

  return (
    <div className="narrow stack-lg">
      <header className="page-header">
        <h1>{isEditing ? "Profil berkebun" : "Kenalan dulu dengan kebunmu"}</h1>
        <p className="muted">
          Data ini dipakai AI untuk memilih tanaman dan jadwal yang cocok. Cukup diisi sekali, bisa
          diubah kapan saja.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="card stack" noValidate>
        <FormField
          label="Lokasi"
          hint='Contoh: "Sukawati, Gianyar, Bali (dataran rendah)"'
          error={fieldErrors.location}
        >
          <input name="location" value={form.location} onChange={handleChange} />
        </FormField>

        <div className="grid-2">
          {SELECT_FIELDS.map((field) => (
            <FormField key={field.name} label={field.label} error={fieldErrors[field.name]}>
              <select name={field.name} value={form[field.name]} onChange={handleChange}>
                <option value="">Pilih...</option>
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
          ))}
        </div>

        <ErrorMessage error={error} />

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Menyimpan..." : isEditing ? "Simpan perubahan" : "Simpan dan mulai"}
        </button>
      </form>
    </div>
  );
}

function pickProfileFields(profile) {
  return Object.fromEntries(Object.keys(EMPTY_PROFILE).map((key) => [key, profile[key] ?? ""]));
}
