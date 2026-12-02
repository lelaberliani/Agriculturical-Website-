// Membungkus halaman yang butuh login.
// requireProfile = true → pengguna yang belum mengisi profil diarahkan ke /onboarding (Flow 2).
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

export default function ProtectedRoute({ requireProfile = false }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <LoadingSpinner label="Memuat sesi..." fullPage />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (requireProfile && !user.hasProfile) return <Navigate to="/onboarding" replace />;

  return <Outlet />;
}
