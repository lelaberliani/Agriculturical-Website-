# 📘 Peta kode dan alur

Dokumen ini menjelaskan **di mana setiap fitur berada** dan **bagaimana alurnya berjalan di kode**. Gunakan untuk belajar dan sebagai bahan presentasi. Untuk menguji website, lihat [`panduan-uji.md`](panduan-uji.md).

---

## 1. Alur satu request (contoh: login)

Semua fitur mengikuti pola yang sama.

```
[Browser] Login.jsx  → handleSubmit()
   ↓
AuthContext.jsx      → login(email, password)
   ↓
services/api.js      → api.post("/auth/login", {...})   ← menyisipkan token, membuka {success, data}
   ↓ HTTP POST http://localhost:3000/api/auth/login
server/src/app.js    → app.use("/api/auth", authRoutes)
   ↓
routes/auth.js       → router.post("/login", login)
   ↓
controllers/authController.js → login(req, res)
   ↓
db/index.js (pool)   → SELECT ... FROM users WHERE email = ?
   ↓
utils/response.js    → ok(res, { token, user })            ← format respons standar
   ↑ jika ada `throw new AppError(...)`, ditangkap middleware/errorHandler.js
```

Fitur AI punya langkah tambahan di controller:

```
aiController.recommend()
  → profileService.getProfileOrThrow()     ambil profil dari database
  → prompts.buildRecommendPrompt()         susun instruksi + data + schema
  → geminiClient.askLLM()                  panggil Gemini (retry, timeout, model cadangan)
      → validators.validateRecommend()     cek dan rapikan JSON
  → ok(res, data)
```

---

## 2. Peta fitur → file

| Fitur (Flow) | Frontend | Backend |
|---|---|---|
| Daftar, login, sesi (Flow 2) | `pages/Login.jsx`, `pages/Register.jsx`, `context/AuthContext.jsx` | `authController.js`, `middleware/authMiddleware.js` |
| Profil berkebun (Flow 2) | `pages/Onboarding.jsx` (juga menu **Profil**) | `profileController.js` |
| Rekomendasi tanaman (Flow 5) | `components/addPlant/RecommendStep.jsx` | `aiController.recommend` |
| Cek kecocokan (Flow 4) | `components/addPlant/CheckPlantStep.jsx` | `aiController.checkPlant` |
| Care journey: pratinjau dan simpan (Flow 6) | `components/addPlant/CareJourneyStep.jsx`, `components/JourneyPhases.jsx` | `aiController.careJourney`, `plantController.createPlant`, `services/scheduleBuilder.js`, `services/fallbackJourneys.js` |
| Dashboard dan tugas harian (Flow 7) | `pages/Dashboard.jsx`, `components/TaskItem.jsx`, `components/PlantCard.jsx` | `taskController.js`, `plantController.listPlants` |
| Detail tanaman | `pages/PlantDetail.jsx`, `components/plantDetail/TaskSchedule.jsx` | `plantController.getPlant` |
| Jurnal + foto + saran AI (Flow 7) | `components/plantDetail/JournalSection.jsx` | `journalController.js`, `middleware/upload.js`, `aiController.advice` |
| Evaluasi mingguan (Flow 8) | `components/plantDetail/EvaluationSection.jsx`, banner di `Dashboard.jsx` | `aiController.evaluate`, `plantController.decideEvaluation` |
| Selesai/gagal + ringkasan pelajaran (Flow 8) | `components/plantDetail/StatusSection.jsx` | `plantController.updatePlantStatus`, `plantController.regenerateLesson` |
| Hapus tanaman/jurnal | `StatusSection.jsx`, `JournalSection.jsx` | `plantController.deletePlant`, `journalController.deleteJournal` |

### Lapisan AI (`server/src/services/llm/`)

| File | Isi |
|---|---|
| `geminiClient.js` | `askLLM()`: timeout, retry 3×, pindah ke model cadangan, validasi |
| `prompts.js` | 6 prompt: cek tanaman, rekomendasi, care journey, saran jurnal, evaluasi, ringkasan pelajaran |
| `schemas.js` | Bentuk JSON yang dipaksakan ke Gemini (structured output) |
| `validators.js` | Pengecekan dan perapian output AI sebelum dikirim ke frontend |

---

## 3. Konsep penting untuk dijelaskan saat presentasi

| Konsep | Di mana | Penjelasan singkat |
|---|---|---|
| **Hash password** | `authController.register` | Password disimpan dengan bcrypt, bukan teks asli. |
| **JWT** | `authMiddleware.js`, `services/api.js` | Token dikirim di header setiap request untuk membuktikan identitas. |
| **Cek kepemilikan data** | `plantService.getOwnedPlantOrThrow` | Setiap query tanaman memakai `user_id` dari token, sehingga data orang lain tidak bisa dibuka. |
| **Placeholder `?`** | Semua query | Mencegah SQL injection. |
| **Transaksi** | `plantController.createPlant`, `decideEvaluation` | Tanaman dan tugasnya tersimpan bersama, atau tidak sama sekali. |
| **Structured output + validasi** | `schemas.js`, `validators.js` | Output AI dipaksa berbentuk JSON tertentu, lalu dicek lagi di backend. |
| **Retry + fallback** | `geminiClient.js`, `fallbackJourneys.js` | Jika AI sibuk, dicoba ulang; jika tetap gagal, care journey memakai template. |
| **Zona waktu WITA** | `utils/date.js` | "Hari ini" dihitung di WITA supaya tugas tidak bergeser satu hari. |
| **Hemat kuota** | `Dashboard.jsx` | AI hanya dipanggil saat tombol ditekan, tidak otomatis. |

---

## 4. Mengetes endpoint dengan Thunder Client

1. `POST http://localhost:3000/api/auth/login`, Body → JSON:
   ```json
   { "email": "demo@kebunpemula.test", "password": "demo12345" }
   ```
2. Salin `data.token`. Untuk endpoint 🔒, buka tab **Auth → Bearer** dan tempel token-nya.
3. Contoh body:
   ```
   POST /api/ai/recommend
   { "preferences": { "goal": "konsumsi sendiri", "patience": "ingin cepat", "care_level": "perawatan minim" } }

   POST /api/ai/check-plant
   { "plant_name": "cabe rawit", "planting_location": "kamar tanpa jendela" }

   POST /api/ai/care-journey
   { "plant_name": "Kangkung", "plant_type": "sayur" }

   PATCH /api/tasks/1
   { "status": "done" }
   ```
4. Jurnal dengan foto: Body → **Form**, isi `note`, `has_problem` (`true`/`false`), dan `photo` (tipe *file*).

---

## 5. Masalah yang sering muncul

| Gejala | Penyebab | Solusi |
|---|---|---|
| Backend: `Variabel JWT_SECRET belum diisi` | File `.env` belum dibuat atau kosong | Salin `.env.example` menjadi `.env` dan isi |
| Backend: `Cannot find package 'multer'` | Library baru belum terpasang | `npm install` di folder `server` |
| `/api/health` → `database: error: ECONNREFUSED` | Laragon belum Start | Klik **Start All** di Laragon |
| `database: error: ER_BAD_DB_ERROR` | Database belum dibuat | Jalankan `schema.sql` |
| Frontend: "Tidak bisa terhubung ke server" | Backend belum berjalan | `npm run dev` di folder `server` |
| Error CORS di console browser | Frontend tidak di port 5173 | Samakan `CLIENT_ORIGIN` di `server/.env` |
| `AI_AUTH_FAILED` | API key salah | Salin ulang key dari AI Studio |
| `AI_QUOTA_EXCEEDED` | Kuota harian habis | Tunggu reset (±15.00–16.00 WITA) atau pakai key anggota lain |
| `AI_UNAVAILABLE` berulang | Server Gemini sibuk atau tidak ada internet | Coba lagi beberapa menit kemudian; cek aistudio.google.com/status |
| Foto tidak tampil | Backend dijalankan dari folder lain | Jalankan `npm run dev` dari folder `server` |
| Login demo gagal | `seed.sql` belum dijalankan | Jalankan `seed.sql` |
