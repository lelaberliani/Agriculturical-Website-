// ✅ SELESAI — halaman sign up (Flow 2). Error per field diambil dari err.details.
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import ErrorMessage from "../components/ErrorMessage";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  // Satu fungsi untuk semua input: memakai atribut "name" pada <input>
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/onboarding", { replace: true }); // akun baru selalu mengisi profil dulu
    } catch (err) {
      setError(err);
      setFieldErrors(err.details ?? {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-header">
          <img src="/favicon.svg" alt="" width="48" height="48" />
          <h1>Buat akun</h1>
          <p className="muted">Mulai kebun pertamamu dengan bantuan AI.</p>
        </div>

        <form onSubmit={handleSubmit} className="stack" noValidate>
          <FormField label="Nama" error={fieldErrors.name}>
            <input name="name" autoComplete="name" value={form.name} onChange={handleChange} />
          </FormField>
          <FormField label="Email" error={fieldErrors.email}>
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
            />
          </FormField>
          <FormField label="Password" hint="Minimal 8 karakter" error={fieldErrors.password}>
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
            />
          </FormField>

          <ErrorMessage error={Object.keys(fieldErrors).length ? null : error} />

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Membuat akun..." : "Daftar"}
          </button>
        </form>

        <p className="auth-switch">
          Sudah punya akun? <Link to="/login">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
