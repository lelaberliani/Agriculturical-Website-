// ✅ SELESAI — semua pemanggilan backend lewat file ini.
// Token login otomatis disisipkan, dan respons {success, data/error} otomatis dibuka.
//
// Pemakaian di komponen:
//   import { api } from "../services/api";
//   const data = await api.get("/tasks/today");
//   const data = await api.post("/ai/recommend", { preferences });
// Jika gagal, fungsi melempar ApiError → tangkap dengan try/catch dan tampilkan err.message.

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const TOKEN_KEY = "kebun_pemula_token";

export class ApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details; // contoh: { email: "Format email tidak valid." }
  }
}

// --- Token disimpan di localStorage agar tetap login setelah refresh ---
export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // localStorage bisa diblokir (misalnya mode privat); abaikan saja
  }
}

// Dipanggil AuthContext supaya pengguna otomatis logout jika token kedaluwarsa
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(method, path, body) {
  // FormData (upload foto) dikirim apa adanya; browser yang mengatur Content-Type-nya
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const headers = isForm ? {} : { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message: "Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.",
    });
  }

  const json = await response.json().catch(() => null);

  if (!response.ok || !json?.success) {
    const error = json?.error ?? {};
    if (response.status === 401 && token) onUnauthorized();
    throw new ApiError({
      status: response.status,
      code: error.code ?? "UNKNOWN_ERROR",
      message: error.message ?? "Terjadi kesalahan. Silakan coba lagi.",
      details: error.details,
    });
  }

  return json.data;
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body ?? {}),
  put: (path, body) => request("PUT", path, body ?? {}),
  patch: (path, body) => request("PATCH", path, body ?? {}),
  delete: (path) => request("DELETE", path),
  // Kirim FormData, contoh: api.upload("/plants/1/journal", formData)
  upload: (path, formData) => request("POST", path, formData),
};

// Alamat lengkap foto jurnal. photoPath dari backend berbentuk "uploads/xxx.jpg".
const SERVER_ORIGIN = new URL(BASE_URL).origin;
export function photoUrl(photoPath) {
  return photoPath ? `${SERVER_ORIGIN}/${photoPath}` : null;
}


// ==========================================
// NOTIFICATION PREFERENCES API
// ==========================================

/**
 * Get notification preferences
 * GET /api/notifications/preferences
 */
export async function getNotificationPreferences() {
  return api.get("/notifications/preferences");
}

/**
 * Update notification preferences
 * PUT /api/notifications/preferences
 *
 * @param {boolean} emailEnabled
 */
export async function updateNotificationPreferences(emailEnabled) {
  return api.put("/notifications/preferences", {
    email_enabled: emailEnabled,
  });
}
