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
          <img src="/favicon.svg" alt="" width="48" height="48" />
          <h1>Masuk ke Kebun Pemula</h1>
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
        <p className="small muted center">Akun demo: demo@kebunpemula.test · demo12345</p>
      </div>
    </div>
  );
}
