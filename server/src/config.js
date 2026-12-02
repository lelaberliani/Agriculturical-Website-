// Semua konfigurasi dari file .env dikumpulkan di sini,
// supaya file lain tidak perlu membaca process.env secara langsung.

function required(name) {
  const value = process.env[name];
  if (value === undefined || value === "") {
    console.error(`❌ Variabel ${name} belum diisi di file server/.env`);
    process.exit(1);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  timezone: process.env.APP_TIMEZONE || "Asia/Makassar",

  jwt: {
    secret: required("JWT_SECRET"),
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },

  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: required("DB_NAME"),
  },

  gemini: {
    // Tidak dibuat "required" supaya server tetap bisa jalan tanpa AI
    // (misalnya saat mengerjakan fitur login). Fitur AI akan mengembalikan error yang jelas.
    apiKey: process.env.GEMINI_API_KEY || "",
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    fallbackModel: process.env.GEMINI_FALLBACK_MODEL || "gemini-3.1-flash-lite",
    timeoutMs: Number(process.env.LLM_TIMEOUT_MS) || 30000,
    maxAttempts: Number(process.env.LLM_MAX_ATTEMPTS) || 3,
  },
};
