// Daftar semua halaman (route) website.
import { Navigate, Route, Routes } from "react-router";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import AddPlant from "./pages/AddPlant";
import PlantDetail from "./pages/PlantDetail";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      {/* Halaman publik */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Wajib login */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/onboarding" element={<Onboarding />} />
        </Route>
      </Route>

      {/* Wajib login DAN sudah mengisi profil berkebun */}
      <Route element={<ProtectedRoute requireProfile />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/plants/new" element={<AddPlant />} />
          <Route path="/plants/:id" element={<PlantDetail />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
