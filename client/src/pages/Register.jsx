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
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              background: "var(--green-100)",
              border: "1px solid var(--green-200)",
              color: "var(--green-700)",
              display: "grid",
              placeItems: "center",
              marginBottom: "0.25rem",
            }}
            aria-hidden="true"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 20h10" />
              <path d="M10 20c5.5-2.5.8-6.4 3-10" />
              <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
              <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
            </svg>
          </div>
          <h1>Buat akun Nanam</h1>
          <p className="muted">Mulai perjalanan berkebun pertamamu dengan bantuan AI.</p>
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