// ✅ SELESAI — state login yang bisa dipakai di semua halaman.
//
// Pemakaian:
//   const { user, login, logout } = useAuth();
//   user = { id, name, email, hasProfile } atau null jika belum login

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, setToken, setUnauthorizedHandler } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true selama sesi lama sedang dicek, supaya halaman tidak "berkedip" ke /login
  const [checking, setChecking] = useState(Boolean(getToken()));

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  // Saat aplikasi dibuka: jika ada token tersimpan, ambil data pengguna dari backend
  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!getToken()) return;

    api
      .get("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => logout())
      .finally(() => setChecking(false));
  }, [logout]);

  async function login(email, password) {
    const data = await api.post("/auth/login", { email, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password) {
    const data = await api.post("/auth/register", { name, email, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  // Dipanggil setelah onboarding berhasil disimpan
  function markProfileComplete() {
    setUser((current) => (current ? { ...current, hasProfile: true } : current));
  }

  const value = { user, checking, login, register, logout, markProfileComplete };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return context;
}
