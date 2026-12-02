import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="auth-page">
      <div className="card center stack">
        <h1>Halaman tidak ditemukan 🍂</h1>
        <p className="muted">Mungkin tautannya salah atau halamannya sudah dipindah.</p>
        <Link to="/" className="btn btn-primary">
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
