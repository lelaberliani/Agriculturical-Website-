// ✅ SELESAI — halaman login (Flow 2). Contoh pola form: state → submit → panggil API → navigasi.
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import ErrorMessage from "../components/ErrorMessage";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Sudah login → langsung ke dashboard
  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault(); // cegah browser me-reload halaman
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await login(email, password);
      // Flow 2: profil belum diisi → onboarding, sudah → halaman tujuan atau dashboard
      const target = loggedIn.hasProfile ? location.state?.from || "/dashboard" : "/onboarding";
      navigate(target, { replace: true });
    } catch (err) {
      setError(err);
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
          <h1>Masuk ke Nanam</h1>
          <p className="muted">Lanjutkan merawat tanamanmu hari ini.</p>
        </div>

        <form onSubmit={handleSubmit} className="stack" noValidate>
          <FormField label="Email">
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Password">
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </FormField>

          <ErrorMessage error={error} />

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="auth-switch">
          Belum punya akun? <Link to="/register">Daftar di sini</Link>
        </p>
        {/* <p className="small muted center">Akun demo: demo@kebunpemula.test · demo12345</p> */}
      </div>
    </div>
  );
}