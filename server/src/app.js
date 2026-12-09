// Entry point backend. Jalankan dari folder server dengan:  npm run dev
// (otomatis membaca file .env dan restart saat file diubah)

import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { checkDatabaseConnection } from "./db/index.js";
import { ok } from "./utils/response.js";
import { todayString } from "./utils/date.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { UPLOAD_DIR } from "./middleware/upload.js";
import { startDailyReminderJob } from './jobs/dailyReminderJob.js';
import notificationRoutes from './routes/notificationRoutes.js';

import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import aiRoutes from "./routes/ai.js";
import plantRoutes from "./routes/plants.js";
import taskRoutes from "./routes/tasks.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware umum
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "200kb" }));

// Foto jurnal bisa dibuka di http://localhost:3000/uploads/<nama-file>
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "7d" }));
app.use('/api/notifications', notificationRoutes);

// Halaman awal backend: mengingatkan bahwa website ada di port 5173
app.get("/", (_req, res) => {
  res.type("html").send(
    '<p style="font-family:sans-serif">🌱 Ini <b>backend</b> Kebun Pemula (API). ' +
      `Website-nya ada di <a href="${config.clientOrigin}">${config.clientOrigin}</a>. ` +
      'Cek kesehatan server: <a href="/api/health">/api/health</a></p>'
  );
});

// Cek kesehatan server — buka http://localhost:3000/api/health di browser
app.get("/api/health", async (_req, res) => {
  let database = "ok";
  try {
    await checkDatabaseConnection();
  } catch (err) {
    database = `error: ${err.code || err.message}`;
  }
  return ok(res, {
    server: "ok",
    database,
    ai_configured: Boolean(config.gemini.apiKey),
    ai_model: config.gemini.model,
    today: todayString(),
  });
});

// Route utama (README bagian 9)
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/plants", plantRoutes);
app.use("/api/tasks", taskRoutes);

// Harus paling akhir
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port, async () => {
  console.log(`🌱 Backend berjalan di http://localhost:${config.port}`);
  try {
    await checkDatabaseConnection();
    console.log(`✅ Terhubung ke database "${config.db.database}"`);
  } catch (err) {
    console.error(`❌ Gagal terhubung ke MySQL (${err.code || err.message}). Pastikan Laragon sudah Start All.`);
  }
  if (!config.gemini.apiKey) {
    console.warn("⚠️  GEMINI_API_KEY kosong — fitur AI tidak akan berjalan.");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  startDailyReminderJob();
});