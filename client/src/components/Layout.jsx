// Kerangka halaman setelah login: header + isi halaman.
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/dashboard" className="brand">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>Kebun Pemula</span>
        </Link>
        <nav className="topbar-nav">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/plants/new">Tambah tanaman</NavLink>
          <NavLink to="/onboarding">Profil</NavLink>
        </nav>
        <div className="topbar-user">
          <span className="muted">Halo, {user?.name?.split(" ")[0]}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
