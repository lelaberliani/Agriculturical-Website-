# 🌱 Kebun Pemula — Website Berkebun Berbantuan AI

> **Catatan:** "Kebun Pemula" adalah nama sementara. Ganti di seluruh dokumen ini setelah tim menyepakati nama final.
>
> **Status (28 November 2026):** semua fitur MVP **dan** fitur tambahan sudah selesai di frontend dan backend. Peta file dan alur kode ada di [`docs/belajar.md`](docs/belajar.md); skenario pengujian langkah demi langkah ada di [`docs/panduan-uji.md`](docs/panduan-uji.md).

Website untuk membantu orang yang ingin mulai berkebun, tetapi pengetahuannya masih terbatas. Pengguna mendapat rekomendasi tanaman yang sesuai dengan kondisi dan kepribadiannya, jadwal perawatan (care journey) yang dipersonalisasi oleh AI, serta fitur untuk mencatat dan memantau perkembangan tanamannya.

Proyek ini adalah tugas kuliah tim 2 orang dengan durasi pengerjaan **1 bulan**. Tujuan utamanya adalah **belajar pemrograman web full stack dan integrasi model AI (LLM)**.

---

## Daftar isi

1. [Latar belakang](#1-latar-belakang)
2. [Tujuan pembelajaran](#2-tujuan-pembelajaran)
3. [Fitur utama](#3-fitur-utama)
4. [Tech stack](#4-tech-stack)
5. [Arsitektur sistem](#5-arsitektur-sistem)
6. [Struktur folder](#6-struktur-folder)
7. [Alur sistem (flowchart)](#7-alur-sistem-flowchart)
8. [Model data (database)](#8-model-data-database)
9. [Rancangan API](#9-rancangan-api)
10. [Integrasi LLM](#10-integrasi-llm)
11. [Cara menjalankan proyek](#11-cara-menjalankan-proyek)
12. [Konvensi tim](#12-konvensi-tim)
13. [Timeline dan progres](#13-timeline-dan-progres)
14. [Catatan keputusan desain](#14-catatan-keputusan-desain)
15. [Batasan yang diketahui](#15-batasan-yang-diketahui)
16. [Glosarium](#16-glosarium)

---

## 1. Latar belakang

| | |
|---|---|
| **Target pengguna** | Pemula di bidang pertanian/berkebun: orang yang ingin mulai berkebun, baik yang sudah punya tanaman incaran maupun yang belum tahu harus menanam apa. |
| **Masalah** | Kesulitan untuk memulai, dan bingung memilih tanaman yang sesuai untuk dirawat dengan kondisi lingkungan dan dirinya sendiri. |
| **Solusi** | Rekomendasi tanaman dan care journey yang dipersonalisasi oleh AI berdasarkan lingkungan, kepribadian, dan kebutuhan pengguna, lalu dilanjutkan dengan tracking perawatan. |
| **Poin utama** | Personalisasi, dengan 2 jalur: (1) pengguna sudah punya pilihan tanaman, (2) pengguna dibantu memilih tanaman. |
| **Hasil yang diharapkan** | Pengguna terbantu untuk memulai dan memilih tanaman yang sesuai dengan lingkungan dan dirinya sendiri. |

---

## 2. Tujuan pembelajaran

Karena ini proyek belajar, setiap fitur sebaiknya dikaitkan dengan skill yang ingin dikuasai:

| Skill | Dipelajari lewat |
|---|---|
| Frontend dengan framework | Membangun halaman dan komponen dengan React |
| Backend dan REST API | Membuat endpoint dengan Express |
| Database relasional | Merancang tabel dan relasi (user → tanaman → tugas → jurnal) |
| Autentikasi | Sign up, login, hashing password, token |
| Integrasi AI | Memanggil Gemini API dengan API key, menyusun prompt, memvalidasi output JSON, menangani kuota |
| Penanganan error | Retry, timeout, fallback, pesan error untuk pengguna |
| Kolaborasi | Git, pembagian tugas, dokumentasi |

---

## 3. Fitur utama

### Fitur wajib (MVP)

- **Autentikasi:** sign up, login, logout.
- **Profil berkebun:** diisi sekali saat onboarding (lokasi, jenis lahan, paparan cahaya, waktu luang, pengalaman, budget), dan bisa diedit.
- **Tambah tanaman, jalur "sudah punya pilihan":** pengguna mengetik nama tanaman → LLM mengecek apakah tanaman dikenali dan cocok → jika kurang cocok, tampilkan alasan dan alternatif.
- **Tambah tanaman, jalur "belum punya pilihan":** pengguna mengisi preferensi → LLM memberi 3 rekomendasi → pengguna memilih satu.
- **Jenis tanaman:** sayur, buah, herbal, dan **tanaman hias**. Tanaman hias tidak punya masa panen, jadi care journey-nya diakhiri fase "Perawatan rutin".
- **Care journey:** LLM membuat jadwal perawatan (fase, tugas, frekuensi, tips) → pengguna melihat pratinjau dan mengonfirmasi → disimpan sebagai daftar tugas bertanggal.
- **Dashboard dan tracking harian:** daftar tugas hari ini, centang tugas selesai, lewati tugas, lihat progres.

### Fitur tambahan (sudah dibuat)

- **Jurnal tanaman:** catatan kondisi dan foto; jika pengguna menandai ada masalah, LLM memberi saran penanganan.
- **Evaluasi berkala:** ringkasan progres mingguan dan usulan penyesuaian jadwal dari LLM.
- **Status dan arsip tanaman:** tandai selesai (sudah panen, atau perjalanan perawatan tanaman hias selesai) atau gagal, lalu LLM membuat ringkasan pelajaran.

---

## 4. Tech stack

| Lapisan | Teknologi | Alasan |
|---|---|---|
| Frontend | **React 19** (dibuat dengan **Vite**) | Library frontend paling banyak dipakai di industri; Vite membuat setup sederhana dan cepat. |
| Routing frontend | React Router 7 (paket `react-router`) | Navigasi antarhalaman (login, dashboard, detail tanaman). |
| Styling | **CSS biasa** dengan CSS variables (`client/src/index.css`) | Tidak menambah materi belajar baru; warna tema cukup diubah di satu tempat. |
| Backend | **Node.js + Express 5** | Satu bahasa (JavaScript) untuk frontend dan backend. Express 5 otomatis meneruskan error dari fungsi `async`, jadi controller tidak perlu try/catch berulang. |
| Database | **MySQL 8** (diakses dengan library `mysql2`) | Database relasional yang paling banyak dipakai di industri. Tim memakai MySQL bawaan **Laragon**; bisa dikelola lewat HeidiSQL (tombol *Database* di Laragon). |
| Autentikasi | `bcryptjs` (hash password) + `jsonwebtoken` (JWT) | Pola autentikasi yang umum dipakai. `bcryptjs` dipilih karena tidak butuh build tool C++ di Windows. |
| AI | **Gemini API** (Google AI Studio), dipanggil dengan `fetch` dari backend | Jauh lebih akurat dan cepat dibanding model lokal 3B di laptop RAM 8 GB, dan punya free tier. |
| Lainnya | `cors`, fitur bawaan Node `--env-file` dan `--watch` | Mengizinkan frontend memanggil backend; membaca `.env` dan restart otomatis tanpa paket tambahan (`dotenv`, `nodemon`). |

**Model Gemini yang dipakai:**

| Peran | Model | Batas free tier (per project) |
|---|---|---|
| Utama | `gemini-3.5-flash-lite` | 15 request/menit, 250K token/menit, **500 request/hari** |
| Cadangan | `gemini-3.1-flash-lite` | 15 request/menit, 250K token/menit, **500 request/hari** |

Model cadangan otomatis dipakai jika model utama sibuk (error 503) atau kuotanya habis (error 429). Kuota harian di-reset tengah malam waktu Pasifik, yaitu sekitar **pukul 15.00–16.00 WITA**. Setiap anggota memakai API key dari project AI Studio masing-masing, sehingga kuotanya terpisah. Angka batas bisa berubah; cek halaman *Rate Limit* di Google AI Studio.

> **Penting:** website ini **tidak memakai data iklim atau API cuaca**. Lokasi diisi pengguna sebagai teks (misalnya "Gianyar, Bali, dataran rendah"), lalu LLM yang menyimpulkan kondisi iklimnya. Semua rekomendasi, pengecekan kecocokan, dan care journey dihasilkan oleh LLM di latar belakang.

---

## 5. Arsitektur sistem

```mermaid
flowchart LR
    U(["Pengguna di browser"]) --> FE["Frontend React - localhost:5173"]
    FE -->|"HTTP request JSON"| BE["Backend Express - localhost:3000"]
    BE -->|"query SQL"| DB[("MySQL Laragon - localhost:3306, database kebun_pemula")]
    BE -->|"HTTPS + API key"| AI["Gemini API - generativelanguage.googleapis.com"]
    AI -->|"respons JSON"| BE
    DB --> BE
    BE -->|"respons JSON"| FE
```

### Pembagian tanggung jawab

| Komponen | Tugas | Yang **tidak** boleh dilakukan |
|---|---|---|
| **Frontend (React)** | Menampilkan halaman, mengambil input pengguna, validasi ringan, menampilkan loading dan error. | Memanggil Gemini langsung, menyimpan API key, atau menyimpan logika bisnis penting. |
| **Backend (Express)** | Autentikasi, validasi data, akses database, menyusun prompt, memanggil Gemini, memvalidasi output LLM. | Mengirim output LLM ke frontend tanpa divalidasi. |
| **Database (MySQL)** | Menyimpan akun, profil, tanaman, tugas, jurnal, evaluasi. | — |
| **LLM (Gemini API)** | Menghasilkan rekomendasi, cek kecocokan, care journey, saran, dan ringkasan dalam format JSON. | Menjadi sumber kebenaran data. Data yang sudah dikonfirmasi pengguna disimpan di database. |

**Prinsip utama:** frontend hanya bicara dengan backend. Semua pemanggilan AI lewat backend, supaya prompt, validasi, penanganan error, dan **API key** ada di satu tempat. API key yang ditaruh di frontend bisa dilihat siapa pun lewat browser.

---

## 6. Struktur folder

Penjelasan setiap file ada di [`docs/belajar.md`](docs/belajar.md).

```
agriculture/
├── README.md
├── docs/
│   ├── belajar.md                # Peta file dan alur kode
│   └── panduan-uji.md            # Skenario pengujian langkah demi langkah
├── .gitignore  .editorconfig  .prettierrc
├── client/                       # Frontend React (Vite)
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx  App.jsx     # Titik awal React dan daftar route
│       ├── index.css             # Tema hijau (CSS variables)
│       ├── constants.js          # Pilihan dropdown dan label
│       ├── utils/format.js       # Format tanggal dan frekuensi berbahasa Indonesia
│       ├── context/AuthContext.jsx
│       ├── services/api.js       # Pemanggil backend + token + upload
│       ├── components/
│       │   ├── Layout, ProtectedRoute, LoadingSpinner, ErrorMessage, AiNotice, FormField
│       │   ├── TaskItem, PlantCard, JourneyPhases
│       │   ├── addPlant/
│       │   │   ├── RecommendStep.jsx     # Flow 5
│       │   │   ├── CheckPlantStep.jsx    # Flow 4
│       │   │   └── CareJourneyStep.jsx   # Flow 6
│       │   └── plantDetail/
│       │       ├── TaskSchedule.jsx      # Jadwal per tanggal (Flow 7)
│       │       ├── JournalSection.jsx    # Jurnal + foto + saran AI (Flow 7)
│       │       ├── EvaluationSection.jsx # Evaluasi + terima/tolak usulan (Flow 8)
│       │       └── StatusSection.jsx     # Selesai/gagal, ringkasan pelajaran, hapus (Flow 8)
│       └── pages/
│           ├── Login.jsx  Register.jsx  Onboarding.jsx    # Flow 2
│           ├── Dashboard.jsx                              # Flow 7 + pengingat Flow 8
│           ├── AddPlant.jsx                               # Flow 4–6
│           ├── PlantDetail.jsx                            # Tab jadwal, fase, jurnal, evaluasi
│           └── NotFound.jsx
└── server/                       # Backend Express
    ├── .env.example
    ├── uploads/                  # Foto jurnal (dibuat otomatis, tidak di-commit)
    ├── scripts/
    │   ├── test-gemini.js        # npm run test:ai
    │   └── test-schedule.js      # npm run test:schedule
    └── src/
        ├── app.js  config.js
        ├── routes/               # auth, profile, ai, plants (+ jurnal), tasks
        ├── controllers/
        │   ├── authController.js  profileController.js
        │   ├── aiController.js       # 5 fitur AI
        │   ├── plantController.js    # Simpan, detail, status, evaluasi, hapus
        │   ├── journalController.js  # Jurnal + foto
        │   └── taskController.js     # Tugas harian
        ├── services/
        │   ├── llm/                  # geminiClient, prompts, schemas, validators
        │   ├── scheduleBuilder.js    # Fase → tugas bertanggal
        │   ├── fallbackJourneys.js   # Care journey cadangan
        │   ├── plantService.js       # Cek kepemilikan tanaman, statistik tugas
        │   └── profileService.js
        ├── middleware/           # authMiddleware, errorHandler, upload (multer)
        ├── utils/                # response, date (WITA), constants
        └── db/                   # schema.sql, seed.sql, index.js
```

---

## 7. Alur sistem (flowchart)

Flowchart dipecah menjadi 8 bagian. Kotak bergaris ganda berarti sub-proses yang dirinci di flow lain, dan kotak ungu menandai langkah yang memanggil LLM.

### Flow 1: Gambaran umum

```mermaid
flowchart TD
    A(["Mulai"]) --> B[["Flow 2: Autentikasi dan onboarding"]]
    B --> C["Dashboard"]
    C --> D{"Aksi pengguna?"}
    D -->|Tambah tanaman| E[["Flow 4: Tambah tanaman"]]
    E --> F[["Flow 6: Buat care journey"]]
    F --> C
    D -->|Buka tugas dan jurnal| G[["Flow 7: Tracking harian"]]
    G --> C
    D -->|Evaluasi atau ubah status| H[["Flow 8: Evaluasi dan status tanaman"]]
    H --> C
    D -->|Edit profil| I[/"Ubah profil berkebun"/]
    I --> C
    D -->|Logout| Z(["Selesai"])
```

### Flow 2: Autentikasi dan onboarding

```mermaid
flowchart TD
    A(["Mulai"]) --> B{"Sudah punya akun?"}
    B -->|Belum| C[/"Isi form sign up: nama, email, password"/]
    C --> D{"Data valid dan email belum terdaftar?"}
    D -->|Tidak| E["Tampilkan pesan error"] --> C
    D -->|Ya| F[("Simpan akun baru")]
    F --> J
    B -->|Sudah| G[/"Isi email dan password"/]
    G --> H{"Kredensial benar?"}
    H -->|Tidak| I["Tampilkan pesan error"] --> G
    H -->|Ya| K{"Profil berkebun sudah diisi?"}
    K -->|Sudah| L(["Masuk ke dashboard"])
    K -->|Belum| J[/"Isi profil berkebun: lokasi, jenis lahan, paparan cahaya, waktu luang, pengalaman, budget"/]
    J --> M{"Semua field wajib terisi?"}
    M -->|Tidak| N["Tandai field yang kosong"] --> J
    M -->|Ya| O[("Simpan profil")]
    O --> L
```

### Flow 3: Pola pemanggilan LLM (dipakai di semua fitur AI)

Flow ini menggambarkan apa yang terjadi di dalam setiap kotak ungu pada flow lain.

```mermaid
flowchart TD
    A(["Frontend meminta fitur AI"]) --> B["Tampilkan indikator loading"]
    B --> C["Backend menyusun prompt: instruksi, data profil, data tanaman, format JSON yang diminta"]
    C --> D["Kirim ke Gemini API: model utama, lalu model cadangan di percobaan terakhir"]
    D --> E{"Respons diterima sebelum batas waktu?"}
    E -->|Tidak| G{"Percobaan kurang dari 3 kali?"}
    E -->|Ya| F{"JSON valid dan field lengkap?"}
    F -->|Ya| H(["Kirim hasil ke frontend"])
    F -->|Tidak| G
    G -->|Ya| D
    G -->|Tidak| I["Gunakan fallback atau siapkan pesan gagal"]
    I --> J(["Frontend menampilkan pesan gagal dan tombol coba lagi"])

    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#26215C
    class D ai
```

### Flow 4: Tambah tanaman

```mermaid
flowchart TD
    A(["Klik Tambah tanaman di dashboard"]) --> B[/"Pilih lokasi tanam: default dari profil, bisa diubah"/]
    B --> C{"Sudah punya tanaman pilihan?"}
    C -->|Belum| D[["Flow 5: Rekomendasi tanaman"]]
    D --> K
    C -->|Sudah| E[/"Ketik nama tanaman"/]
    E --> F[["LLM: kenali nama tanaman dan cek kecocokan dengan kondisi pengguna"]]
    F --> G{"Tanaman dikenali?"}
    G -->|Tidak| H["Minta pengguna memperjelas nama tanaman"] --> E
    G -->|Ya| I{"Cocok dengan kondisi pengguna?"}
    I -->|Cocok| K["Tanaman terpilih"]
    I -->|Kurang cocok| J[/"Tampilkan alasan dan 3 alternatif dari LLM"/]
    J --> L{"Pilihan pengguna?"}
    L -->|Tetap lanjut dengan risiko| K
    L -->|Pilih alternatif| K
    L -->|Ganti tanaman| E
    K --> M[["Flow 6: Buat care journey"]]

    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#26215C
    class F ai
```

### Flow 5: Rekomendasi tanaman

```mermaid
flowchart TD
    A(["Pengguna belum punya pilihan tanaman"]) --> B[/"Isi preferensi: tujuan menanam, kesabaran menunggu panen, tingkat perawatan yang diinginkan"/]
    B --> C["Gabungkan preferensi dengan profil dan lokasi tanam"]
    C --> D[["LLM: hasilkan 3 rekomendasi tanaman dalam JSON"]]
    D --> E{"Berhasil?"}
    E -->|Tidak| F["Tampilkan pesan gagal dan tombol coba lagi"] --> D
    E -->|Ya| G[/"Tampilkan 3 kartu: nama, alasan cocok, tingkat kesulitan, estimasi waktu panen, estimasi biaya"/]
    G --> H{"Ada yang cocok?"}
    H -->|Ya| I["Pengguna memilih satu tanaman"]
    H -->|Tidak| J{"Ubah preferensi?"}
    J -->|Ya| B
    J -->|Tidak, minta opsi lain| K["Kirim ulang beserta daftar tanaman yang sudah ditolak"] --> D
    I --> L(["Kembali ke alur tambah tanaman"])

    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#26215C
    class D ai
```

### Flow 6: Buat care journey

```mermaid
flowchart TD
    A(["Tanaman terpilih"]) --> B["Backend menyusun data: tanaman, profil, lokasi tanam, catatan risiko jika ada"]
    B --> C[["LLM: buat care journey dalam JSON berisi fase pertumbuhan, tugas, frekuensi, dan tips"]]
    C --> D{"Berhasil?"}
    D -->|Tidak| E["Tampilkan pesan gagal dan tombol coba lagi"] --> C
    D -->|Ya| F[/"Tampilkan pratinjau care journey"/]
    F --> G[/"Atur nama panggilan tanaman dan tanggal mulai"/]
    G --> H{"Keputusan pengguna?"}
    H -->|Minta buat ulang| I[/"Isi catatan perubahan, misalnya tugas lebih sedikit"/] --> C
    H -->|Batal| J(["Kembali ke dashboard tanpa menyimpan"])
    H -->|Simpan| K["Ubah fase dan frekuensi menjadi daftar tugas bertanggal"]
    K --> L[("Simpan tanaman, care journey, dan tugas")]
    L --> M(["Tampilkan di dashboard"])

    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#26215C
    class C ai
```

### Flow 7: Tracking harian

```mermaid
flowchart TD
    A(["Buka dashboard"]) --> B[("Ambil tugas hari ini dan tugas yang terlewat")]
    B --> C[/"Tampilkan daftar tugas per tanaman"/]
    C --> D{"Aksi pengguna?"}
    D -->|Centang tugas| E[("Tandai tugas selesai")]
    E --> F["Perbarui progres tanaman"]
    F --> C
    D -->|Lewati tugas| G[("Tandai tugas dilewati")] --> C
    D -->|Tulis jurnal| H[/"Isi catatan kondisi tanaman, foto opsional, centang jika ada masalah"/]
    H --> I[("Simpan entri jurnal")]
    I --> J{"Pengguna menandai ada masalah?"}
    J -->|Tidak| C
    J -->|Ya| K[["LLM: beri saran penanganan berdasarkan catatan"]]
    K --> L[/"Tampilkan saran penanganan"/] --> C
    D -->|Evaluasi atau ubah status| M[["Flow 8: Evaluasi dan status tanaman"]]

    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#26215C
    class K ai
```

### Flow 8: Evaluasi berkala dan status tanaman

```mermaid
flowchart TD
    A(["Dashboard dibuka dan evaluasi terakhir lebih dari 7 hari, atau pengguna klik Evaluasi"]) --> B[("Ambil jurnal dan riwayat tugas sejak evaluasi terakhir")]
    B --> C[["LLM: ringkas progres dan usulkan penyesuaian jadwal"]]
    C --> D[/"Tampilkan ringkasan dan usulan perubahan"/]
    D --> E{"Terima usulan?"}
    E -->|Ya| F[("Perbarui tugas mendatang")]
    E -->|Tidak| G["Jadwal tetap"]
    F --> H{"Status tanaman?"}
    G --> H
    H -->|Masih tumbuh| I(["Lanjut tracking harian"])
    H -->|"Sudah panen / selesai dirawat"| J["Tandai selesai"]
    H -->|Mati atau gagal| K["Tandai gagal"]
    J --> L[["LLM: buat ringkasan pelajaran dari perjalanan tanaman"]]
    K --> L
    L --> M[("Arsipkan tanaman beserta ringkasannya")]
    M --> N(["Kembali ke dashboard dan tawarkan menanam lagi"])

    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#26215C
    class C,L ai
```

---

## 8. Model data (database)

Rancangan awal untuk **MySQL**. Jika tabel atau kolom berubah, perbarui diagram dan tabel di bagian ini **sebelum** mengubah `schema.sql`, supaya dokumentasi dan kode tetap sinkron.

```mermaid
erDiagram
    USERS ||--o| GARDEN_PROFILES : memiliki
    USERS ||--o{ PLANTS : menanam
    PLANTS ||--o{ TASKS : punya
    PLANTS ||--o{ JOURNAL_ENTRIES : dicatat
    PLANTS ||--o{ EVALUATIONS : dievaluasi

    USERS {
        int id PK
        string name
        string email
        string password_hash
        datetime created_at
    }
    GARDEN_PROFILES {
        int id PK
        int user_id FK
        string location
        string land_type
        string sunlight
        string free_time
        string experience_level
        string budget
        datetime updated_at
    }
    PLANTS {
        int id PK
        int user_id FK
        string plant_name
        string plant_type
        string nickname
        string planting_location
        string status
        boolean risk_acknowledged
        json care_journey_json
        date start_date
        text lesson_summary
        datetime created_at
    }
    TASKS {
        int id PK
        int plant_id FK
        string title
        string description
        string phase
        date due_date
        string status
        datetime completed_at
    }
    JOURNAL_ENTRIES {
        int id PK
        int plant_id FK
        text note
        string photo_path
        boolean has_problem
        text ai_advice
        datetime created_at
    }
    EVALUATIONS {
        int id PK
        int plant_id FK
        text summary
        json suggested_changes_json
        boolean accepted
        datetime created_at
    }
```

### Penjelasan kolom penting

| Tabel.kolom | Nilai yang mungkin | Keterangan |
|---|---|---|
| `garden_profiles.land_type` | `balkon`, `pekarangan`, `pot_dalam_ruangan`, `lainnya` | Pilihan dropdown di form onboarding. |
| `garden_profiles.sunlight` | `penuh`, `sebagian`, `sedikit` | Perkiraan paparan matahari per hari. |
| `garden_profiles.free_time` | `kurang_15_menit`, `15_30_menit`, `lebih_30_menit` | Waktu luang per hari. |
| `garden_profiles.experience_level` | `belum_pernah`, `pernah_sedikit`, `cukup_berpengalaman` | Pengalaman berkebun. |
| `garden_profiles.budget` | `di_bawah_50rb`, `50rb_200rb`, `di_atas_200rb` | Budget awal. |
| `plants.planting_location` | teks bebas | Default diambil dari profil, bisa diubah per tanaman. |
| `plants.plant_type` | `sayur`, `buah`, `herbal`, `hias`, `lainnya` | Jenis tanaman. `hias` tidak punya masa panen. |
| `plants.status` | `growing`, `completed`, `failed` | `completed` = sudah panen (sayur/buah/herbal) atau perjalanan perawatan selesai (hias). |
| `plants.risk_acknowledged` | `true` / `false` | `true` jika pengguna tetap lanjut padahal LLM menilai kurang cocok. |
| `plants.care_journey_json` | JSON | Salinan lengkap care journey dari LLM yang sudah dikonfirmasi pengguna. |
| `tasks.status` | `pending`, `done`, `skipped` | Status tugas harian. |

### `schema.sql` dan `seed.sql`

Skema lengkap ada di [`server/src/db/schema.sql`](server/src/db/schema.sql) dan aman dijalankan ulang (`CREATE TABLE IF NOT EXISTS`). Data contoh ada di [`server/src/db/seed.sql`](server/src/db/seed.sql): satu akun demo (`demo@kebunpemula.test` / `demo12345`), profil berkebun, dan dua tanaman (kangkung dan sirih gading) beserta tugas yang tanggalnya relatif dari hari ini.

Catatan untuk MySQL:
- `ON DELETE CASCADE` berarti jika satu tanaman dihapus, tugas, jurnal, dan evaluasinya ikut terhapus.
- `BOOLEAN` di MySQL sebenarnya disimpan sebagai `TINYINT(1)`, jadi nilainya terbaca `0` atau `1` di JavaScript.
- Kolom bertipe `JSON` otomatis divalidasi MySQL; data yang bukan JSON valid akan ditolak.
- Charset `utf8mb4` dipakai supaya teks berbahasa Indonesia, simbol seperti "–", dan emoji tersimpan dengan benar.
- Koneksi di [`server/src/db/index.js`](server/src/db/index.js) memakai `dateStrings: true`, sehingga kolom `DATE` terbaca sebagai teks `"2026-11-11"` dan tidak bergeser karena zona waktu.

### Aturan query

- Selalu gunakan placeholder `?` untuk input pengguna (mencegah SQL injection).
- Setiap query tanaman/tugas wajib memfilter `user_id = req.user.id`, supaya pengguna tidak bisa membuka data milik orang lain.
- Simpan tanaman beserta tugas-tugasnya dalam satu **transaksi** (contoh lengkap ada di komentar `plantController.js`).
- "Hari ini" dihitung di JavaScript dengan `todayString()` (zona WITA), bukan `CURDATE()`, supaya hasilnya sama di laptop siapa pun.

---

## 9. Rancangan API

Semua endpoint diawali `/api`. Endpoint bertanda 🔒 membutuhkan header `Authorization: Bearer <token>`.

### Autentikasi dan profil

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Membuat akun baru |
| POST | `/api/auth/login` | Login, mengembalikan token JWT dan `user.hasProfile` |
| GET 🔒 | `/api/auth/me` | Data pengguna dari token (dipakai saat halaman di-refresh) |
| GET 🔒 | `/api/profile` | Mengambil profil berkebun |
| PUT 🔒 | `/api/profile` | Membuat atau memperbarui profil berkebun |

### Fitur AI

| Method | Endpoint | Fungsi | Flow |
|---|---|---|---|
| POST 🔒 | `/api/ai/check-plant` | Mengenali nama tanaman dan cek kecocokan | Flow 4 |
| POST 🔒 | `/api/ai/recommend` | Menghasilkan 3 rekomendasi tanaman | Flow 5 |
| POST 🔒 | `/api/ai/care-journey` | Membuat pratinjau care journey (belum disimpan) | Flow 6 |
| POST 🔒 | `/api/ai/advice` | Body `{ journal_id }`: buat (ulang) saran penanganan untuk jurnal bermasalah | Flow 7 |
| POST 🔒 | `/api/ai/evaluate/:plantId` | Ringkasan progres dan usulan perubahan jadwal (disimpan, menunggu keputusan) | Flow 8 |

### Tanaman, tugas, dan jurnal

| Method | Endpoint | Fungsi |
|---|---|---|
| GET 🔒 | `/api/plants` | Daftar tanaman + progres + penanda `evaluation_due` (Flow 8) |
| POST 🔒 | `/api/plants` | Menyimpan tanaman beserta care journey yang sudah dikonfirmasi, sekaligus membuat tugasnya (transaksi) |
| GET 🔒 | `/api/plants/:id` | Detail tanaman + semua tugas, jurnal, dan evaluasi |
| DELETE 🔒 | `/api/plants/:id` | Menghapus tanaman beserta tugas, jurnal, foto, dan evaluasinya |
| PATCH 🔒 | `/api/plants/:id/status` | Mengubah status (`completed` / `failed`), menghapus tugas mendatang, dan membuat ringkasan pelajaran AI |
| POST 🔒 | `/api/plants/:id/lesson` | Membuat ulang ringkasan pelajaran jika sebelumnya gagal |
| POST 🔒 | `/api/plants/:id/evaluations/:evaluationId/decision` | Body `{ accept: true/false }`. Jika diterima, tugas mendatang dijadwalkan ulang |
| GET 🔒 | `/api/tasks/today` | Semua tugas hari ini + tugas terlewat yang belum dikerjakan |
| PATCH 🔒 | `/api/tasks/:id` | Mengubah status tugas (`done` / `skipped` / `pending` untuk membatalkan) |
| GET 🔒 | `/api/plants/:id/journal` | Daftar jurnal satu tanaman |
| POST 🔒 | `/api/plants/:id/journal` | Menambah entri jurnal (`multipart/form-data`: `note`, `has_problem`, `photo` opsional). Jika `has_problem`, saran AI langsung dibuat |
| DELETE 🔒 | `/api/plants/:id/journal/:journalId` | Menghapus entri jurnal beserta fotonya |

### Lain-lain

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Cek server, koneksi database, dan konfigurasi AI. Buka di browser untuk memastikan backend siap. |
| GET | `/uploads/<nama-file>` | Membuka foto jurnal |

### Format respons standar

Supaya frontend selalu tahu cara membaca respons, semua endpoint memakai bentuk yang sama:

```json
// Berhasil
{ "success": true, "data": { } }

// Gagal
{ "success": false, "error": { "code": "AI_TIMEOUT", "message": "AI terlalu lama merespons. Silakan coba lagi." } }

// Gagal validasi form: "details" berisi pesan per field
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": { "email": "Format email tidak valid." } } }
```

---

## 10. Integrasi LLM

### Cara backend memanggil Gemini

Semua pemanggilan lewat satu fungsi, `askLLM()` di [`server/src/services/llm/geminiClient.js`](server/src/services/llm/geminiClient.js). Fungsi ini mengirim request ke endpoint `generateContent` Gemini dengan:

- `systemInstruction`: aturan umum (Bahasa Indonesia, nama tanaman umum, jujur soal kebutuhan cahaya, dan sebagainya),
- `contents`: data pengguna dalam bentuk JSON terstruktur,
- `generationConfig.responseMimeType = "application/json"` dan **`responseSchema`** (structured output), supaya Gemini dipaksa menjawab sesuai kontrak di bawah.

```js
// Contoh pemakaian di controller (lihat aiController.js → recommend)
const prompt = buildRecommendPrompt({ profile, plantingLocation, preferences, rejected });
const { data, model } = await askLLM({ ...prompt, validate: validateRecommend, temperature: 0.7 });
return ok(res, { ...data, model });
```

Urutan percobaan (dengan `LLM_MAX_ATTEMPTS=3`): **model utama → model utama → model cadangan**. Jika model utama mengembalikan 429 (kuota habis) atau 404, percobaan berikutnya langsung pindah ke model cadangan, karena kuota tiap model dihitung terpisah.

### Aturan menulis prompt

1. Semua prompt disimpan di `prompts.js`, bentuk JSON-nya di `schemas.js`, dan pengecekannya di `validators.js`. Jangan menulis prompt di controller.
2. Selalu sebutkan **bentuk JSON yang diharapkan** lewat schema.
3. Masukkan data pengguna (profil, lokasi tanam, preferensi) sebagai JSON terstruktur, bukan kalimat panjang.
4. Minta jawaban dalam **Bahasa Indonesia** dan dengan bahasa yang ramah pemula.
5. AI hanya dipanggil saat pengguna menekan tombol, **jangan** otomatis berulang (misalnya setiap kali mengetik), karena kuota harian terbatas.
6. Setiap perubahan prompt yang signifikan dicatat di [Catatan keputusan desain](#14-catatan-keputusan-desain).

### Kontrak JSON tiap fitur

Ini "kesepakatan" antara backend dan frontend. Validator di `validators.js` mengecek dan merapikan bentuk ini (misalnya membuang awalan "Tanaman ") sebelum data dikirim ke frontend. Setiap respons AI juga menyertakan field `model` (nama model yang menjawab).

**`/api/ai/check-plant`**
```json
{
  "recognized": true,
  "normalized_name": "Cabai rawit",
  "plant_type": "sayur",
  "suitable": false,
  "reason": "Lokasi di dalam ruangan dengan sedikit cahaya kurang ideal karena cabai butuh matahari penuh.",
  "alternatives": [
    { "name": "Sirih gading", "reason": "Tahan cahaya rendah dan mudah dirawat." }
  ]
}
```

**`/api/ai/recommend`**
```json
{
  "recommendations": [
    {
      "name": "Kangkung",
      "plant_type": "sayur",
      "reason": "Cepat panen dan cocok untuk pemula dengan waktu luang sedikit.",
      "difficulty": "mudah",
      "harvest_time": "3–4 minggu",
      "estimated_cost": "Rp20.000–50.000"
    }
  ]
}
```
`difficulty` selalu salah satu dari `mudah`, `sedang`, `sulit`. `harvest_time` berupa string kosong `""` untuk tanaman hias.

**`/api/ai/care-journey`**
```json
{
  "journey": {
    "plant_name": "Kangkung",
    "plant_type": "sayur",
    "is_fallback": false,
    "phases": [
      {
        "name": "Penyemaian",
        "duration_days": 7,
        "tasks": [
          { "title": "Siram media tanam", "frequency_days": 1, "description": "Jaga tanah tetap lembap, jangan sampai tergenang." }
        ],
        "tips": ["Letakkan di tempat teduh pada minggu pertama."]
      }
    ]
  }
}
```

`frequency_days`: `1` = setiap hari, `7` = seminggu sekali, `0` = sekali saja di awal fase. Total durasi dibatasi 120 hari dan maksimal 300 tugas. Backend mengubah `phases` menjadi baris-baris di tabel `tasks` dengan [`scheduleBuilder.js`](server/src/services/scheduleBuilder.js) (coba: `npm run test:schedule`). `is_fallback: true` berarti AI gagal dan yang dipakai adalah template standar.

**`/api/ai/advice`** (disimpan di `journal_entries.ai_advice` sebagai JSON)
```json
{
  "possible_causes": ["Penyiraman berlebihan"],
  "advice": ["Kurangi penyiraman menjadi 2 hari sekali.", "Pastikan pot punya lubang drainase."],
  "urgency": "sedang"
}
```
`urgency`: `rendah`, `sedang`, atau `tinggi`.

**`/api/ai/evaluate/:plantId`** (disimpan di tabel `evaluations`)
```json
{
  "evaluation": {
    "id": 3,
    "summary": "Tanaman tumbuh baik, 9 dari 10 tugas minggu ini selesai.",
    "suggested_changes": [
      { "task_title": "Siram tanaman", "new_frequency_days": 2, "reason": "Daun mulai menguning, tanda terlalu basah." }
    ],
    "accepted": null
  }
}
```
`task_title` divalidasi harus sama persis dengan judul tugas yang masih berjalan, supaya AI tidak bisa mengarang tugas baru. Jika tidak ada usulan, `accepted` langsung `true`.

**Ringkasan pelajaran** (saat status diubah, disimpan di `plants.lesson_summary` sebagai JSON)
```json
{
  "summary": "Kangkung tumbuh baik dan dipanen setelah 4 minggu.",
  "went_well": ["Penyiraman rutin hampir setiap hari"],
  "to_improve": ["Cek hama lebih sering di fase pertumbuhan"],
  "next_suggestion": "Coba tanam bayam di pot yang sama."
}
```

### Penanganan kegagalan

| Situasi | Kode error | Penanganan |
|---|---|---|
| Server Gemini sibuk (503) | `AI_UNAVAILABLE` | Coba ulang dengan jeda 1–2 detik, percobaan terakhir memakai model cadangan. |
| Tidak merespons dalam `LLM_TIMEOUT_MS` | `AI_TIMEOUT` | Sama seperti di atas. |
| Output bukan JSON valid atau field kurang | `AI_INVALID_OUTPUT` | Anggap gagal, lalu coba ulang. |
| Kuota habis (429) | `AI_QUOTA_EXCEEDED` | Pindah ke model cadangan. Jika tetap habis, tampilkan pesan untuk mencoba lagi setelah kuota di-reset. |
| API key salah (401/403) | `AI_AUTH_FAILED` | Langsung berhenti, tidak dicoba ulang. |
| `GEMINI_API_KEY` kosong | `AI_NOT_CONFIGURED` | Server tetap jalan; hanya fitur AI yang menolak. |
| Tidak ada internet | `AI_UNAVAILABLE` | Pesan "cek koneksi internet". |
| Care journey gagal terus | — | Pakai template di [`fallbackJourneys.js`](server/src/services/fallbackJourneys.js) (`is_fallback: true`), kecuali jika penyebabnya kuota atau API key. |
| Saran jurnal gagal | — | Jurnal tetap tersimpan; tombol "Minta saran AI" muncul di entri itu. |
| Ringkasan pelajaran gagal | — | Status tetap tersimpan; tombol "Buat ringkasan dengan AI" muncul di halaman tanaman. |

---

## 11. Cara menjalankan proyek

### Prasyarat

- [Node.js](https://nodejs.org/) versi LTS (tim memakai v26)
- MySQL 8 lewat [Laragon](https://laragon.org/) (atau MySQL Community Server / XAMPP)
- API key Gemini dari [Google AI Studio](https://aistudio.google.com/) (setiap anggota membuat sendiri)
- Git dan VS Code

Di Windows, jika `npm` di PowerShell menampilkan error `running scripts is disabled`, jalankan sekali: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

### Langkah pertama kali

Jalankan dari PowerShell biasa (bukan Administrator), di folder proyek.

```powershell
# 1. Nyalakan Laragon (Start All), lalu buat database, tabel, dan data contoh
cd server
cmd /c "mysql -u root < src\db\schema.sql"
cmd /c "mysql -u root < src\db\seed.sql"

# 2. Siapkan backend
npm install
Copy-Item .env.example .env   # lalu isi JWT_SECRET dan GEMINI_API_KEY di file .env
npm run test:ai               # opsional: tes koneksi Gemini (memakai 1 kuota)
npm run dev                   # berjalan di http://localhost:3000

# 3. Siapkan frontend (buka terminal baru, biarkan backend tetap berjalan)
cd C:\Users\jayak\Projects\agriculture\client
npm install
npm run dev                   # buka http://localhost:5173
```

PowerShell tidak mengenal tanda `<`, jadi perintahnya dibungkus `cmd /c`. Di Command Prompt biasa, cukup tulis `mysql -u root < src\db\schema.sql`. Jika MySQL memakai password, tambahkan `-p`. Cara lain: buka HeidiSQL dari tombol *Database* di Laragon, lalu jalankan isi file SQL-nya.

Jika `npm install` di folder `server` sudah pernah dijalankan sebelum 28 November, jalankan sekali lagi karena ada library baru (`multer` untuk upload foto).

Cek kesiapan backend di http://localhost:3000/api/health. Hasil yang diharapkan: `"database": "ok"` dan `"ai_configured": true`.

Login pertama bisa memakai akun demo: `demo@kebunpemula.test` / `demo12345`.

### Isi `server/.env.example`

```env
PORT=3000
CLIENT_ORIGIN=http://localhost:5173
APP_TIMEZONE=Asia/Makassar
JWT_SECRET=ganti_dengan_string_acak_yang_panjang
JWT_EXPIRES_IN=7d
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=kebun_pemula
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=gemini-3.1-flash-lite
LLM_TIMEOUT_MS=30000
LLM_MAX_ATTEMPTS=3
```

File `.env` **tidak boleh** di-commit (sudah ada di `.gitignore`). Jangan kirim API key lewat chat atau screenshot. Jika bocor, hapus key itu di AI Studio dan buat yang baru.

### Perintah npm

| Folder | Perintah | Fungsi |
|---|---|---|
| `server` | `npm run dev` | Menjalankan backend dan restart otomatis saat file diubah |
| `server` | `npm run test:ai` | Tes satu panggilan rekomendasi ke Gemini |
| `server` | `npm run test:schedule` | Melihat hasil `scheduleBuilder` tanpa database dan AI |
| `client` | `npm run dev` | Menjalankan frontend |
| `client` | `npm run build` | Build produksi (cek apakah ada error kompilasi) |

Setelah `npm install` pertama kali, commit file `package-lock.json` yang terbentuk supaya versi library kedua anggota sama.

---

## 12. Konvensi tim

### Pembagian peran

| Anggota | Fokus utama | Juga ikut mengerjakan |
|---|---|---|
| _Nama anggota 1_ | Frontend React | Minimal 1 endpoint backend |
| _Nama anggota 2_ | Backend Express + integrasi LLM | Minimal 1 halaman frontend |

Tujuannya agar keduanya tetap belajar full stack.

### Git

- **Branch utama:** `main` selalu dalam kondisi bisa dijalankan.
- **Branch fitur:** `feature/nama-fitur`, misalnya `feature/login`, `feature/care-journey`.
- **Perbaikan bug:** `fix/deskripsi-singkat`.
- Gabungkan ke `main` lewat pull request, dan minta anggota lain melihat sekilas sebelum merge.

**Format pesan commit:**

```
feat: tambah halaman login
fix: perbaiki validasi email di register
docs: perbarui rancangan API di README
refactor: pindahkan prompt ke prompts.js
```

### Definisi "selesai"

Sebuah fitur dianggap selesai jika:

- [ ] Berjalan di laptop kedua anggota tim.
- [ ] Menangani kondisi error (input kosong, AI gagal, data tidak ditemukan).
- [ ] README diperbarui jika ada perubahan alur, tabel, atau endpoint.
- [ ] Sudah di-merge ke `main`.

---

## 13. Timeline dan progres

Centang setiap item yang sudah selesai.

### Minggu 1: Fondasi
- [ ] Belajar dasar React (komponen, props, state, `useEffect`)
- [ ] Belajar dasar Express (route, request, response)
- [x] Struktur folder dan `.gitignore`
- [ ] Repositori GitHub dibuat dan kedua anggota bisa push
- [x] Tes model LLM (Ollama vs Gemini) dan pilih Gemini
- [x] Install MySQL (Laragon), buat `schema.sql`, dan koneksi database dengan `mysql2`
- [ ] `npm run test:ai` berhasil di laptop kedua anggota

### Minggu 2: Fitur dasar
- [x] Register dan login (backend + frontend)
- [x] Middleware autentikasi
- [x] Form onboarding profil berkebun (tampilan)
- [x] Simpan profil berkebun: `PUT /api/profile`
- [x] Kerangka halaman dashboard

### Minggu 3: Fitur AI utama
- [x] `geminiClient.js` dengan timeout, retry, model cadangan, dan validasi
- [x] Cek kecocokan tanaman (Flow 4)
- [x] Rekomendasi tanaman (Flow 5)
- [x] Care journey: pratinjau, konfirmasi, simpan tugas (Flow 6)
- [x] Tracking tugas harian (Flow 7)

### Minggu 4: Penyempurnaan
- [x] Fitur tambahan: jurnal, evaluasi, status tanaman (jika waktu cukup)
- [x] Perapian tampilan dan pesan error
- [ ] Testing seluruh alur dari awal sampai akhir (ikuti [`docs/panduan-uji.md`](docs/panduan-uji.md))
- [ ] Finalisasi README dan persiapan presentasi

---

## 14. Catatan keputusan desain

Catat setiap keputusan penting di sini beserta alasannya, supaya kalian ingat kenapa sesuatu dibuat seperti itu (dan bisa menjelaskannya saat presentasi).

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-11-01 | Memilih ide website untuk pemula berkebun, bukan prediksi masa tanam berbasis machine learning | Lebih sesuai dengan stack JavaScript, tidak butuh dataset berlabel, risiko gagal dalam 1 bulan lebih rendah, dan porsi belajar web lebih besar. |
| 2026-11-01 | Stack: React (Vite), Express, MySQL, Ollama | Satu bahasa untuk frontend dan backend, gratis, dan bisa berjalan sepenuhnya lokal. |
| 2026-11-01 | Database diganti dari SQLite ke MySQL | MySQL paling banyak dipakai di industri dan di perkuliahan, sehingga lebih bernilai untuk dipelajari. Konsekuensinya, setiap anggota perlu menjalankan server MySQL di laptopnya. |
| 2026-11-01 | Tidak memakai data iklim atau API cuaca; semua dari LLM | Menyederhanakan arsitektur; lokasi diisi sebagai teks dan LLM yang menyimpulkan kondisinya. |
| 2026-11-01 | Profil berkebun diisi sekali saat onboarding | Pengguna tidak perlu mengisi ulang setiap kali menambah tanaman. |
| 2026-11-01 | Lokasi tanam disimpan per tanaman, dengan default dari profil | Satu pengguna bisa punya tanaman di beberapa tempat (misalnya balkon dan dalam kamar). |
| 2026-11-01 | Evaluasi berkala dipicu saat dashboard dibuka | Website hanya berjalan lokal, jadi server belum tentu menyala tepat setiap 7 hari. |
| 2026-11-01 | Foto di jurnal hanya disimpan, tidak dianalisis | LLM teks tidak bisa membaca gambar; analisis foto butuh model vision. |
| 2026-11-01 | Care journey ditampilkan sebagai pratinjau sebelum disimpan | Pengguna bisa meminta perubahan atau membatalkan sebelum data masuk database. |
| 2026-11-10 | **AI diganti dari Ollama (model lokal) ke Gemini API** | Hasil tes: di laptop RAM 8 GB, `llama3.2:3b` butuh ±30 detik per jawaban, dan kedua model 3B (llama, qwen) mengarang nama tanaman ("Kelengkup", "Kiambu"). Gemini Flash-Lite menjawab dalam ±2 detik dengan nama tanaman yang benar. Konsekuensi: wajib internet dan ada kuota harian. |
| 2026-11-10 | Model `gemini-3.5-flash-lite`, cadangan `gemini-3.1-flash-lite` | Keduanya punya kuota 500 request/hari. `gemini-3.8-flash` hanya 20/hari dan sering 503; `gemini-2.5-flash-lite` mengembalikan 404. Model berlabel preview atau `-latest` dihindari karena bisa berubah tanpa pemberitahuan. |
| 2026-11-10 | Memakai structured output (`responseSchema`) | Bentuk JSON dipaksa dari sisi Gemini, dan `difficulty` dibatasi ke `mudah`/`sedang`/`sulit`. Tetap divalidasi ulang di backend. |
| 2026-11-10 | System prompt: nama tanaman umum tanpa awalan "Tanaman", jangan mengarang, jujur soal cahaya | Dari hasil tes, model menulis "Tanaman Lidah Buaya", mengarang nama, dan menyebut cabai cocok di matahari sebagian. |
| 2026-11-11 | Tanaman hias didukung; kolom `plant_type`; status `harvested` diganti `completed` | Banyak calon pengguna menyukai tanaman hias, yang tidak punya masa panen. |
| 2026-11-11 | `bcryptjs` menggantikan `bcrypt` | Tidak butuh build tool C++ di Windows. |
| 2026-11-11 | `node --env-file` dan `--watch` menggantikan `dotenv` dan `nodemon` | Fitur bawaan Node 22+, mengurangi dependency. |
| 2026-11-11 | Styling dengan CSS biasa + CSS variables | Tidak menambah materi belajar baru dalam waktu 1 bulan; tema hijau cukup diatur di satu file. |
| 2026-11-11 | Tanggal tugas memakai teks `YYYY-MM-DD` dan zona WITA | Mencegah "tugas hari ini" bergeser satu hari antara jam 00.00–08.00 WITA. |
| 2026-11-11 | Jadwal care journey dibatasi 120 hari / 300 tugas | Mencegah ribuan baris tugas dari satu tanaman. |
| 2026-11-11 | Fondasi dibuat lengkap, fitur dikerjakan tim lewat `TODO` | Pola lengkap tersedia sebagai contoh (auth, rekomendasi), sementara porsi belajar tetap ada untuk kedua anggota. |
| 2026-11-28 | Semua TODO diselesaikan, termasuk fitur tambahan | Mendekati tenggat tugas. |
| 2026-11-28 | Pengingat evaluasi mingguan hanya berupa banner di dashboard; AI dipanggil saat pengguna menekan "Evaluasi sekarang" | Memanggil AI otomatis setiap dashboard dibuka akan menghabiskan kuota harian. |
| 2026-11-28 | Usulan evaluasi diterapkan dengan menjadwalkan ulang tugas mendatang yang judulnya sama, sampai tanggal tugas terakhir yang lama | Riwayat tugas yang sudah lewat tidak diubah, dan durasi fase tetap sama. |
| 2026-11-28 | Saat tanaman diarsipkan, tugas mendatang yang belum dikerjakan dihapus | Tanaman yang sudah selesai/gagal tidak lagi memunculkan tugas di dashboard. |
| 2026-11-28 | Foto jurnal disimpan di `server/uploads` dengan `multer` (maks. 3 MB, JPG/PNG/WEBP), nama file diacak | Sederhana untuk proyek lokal; nama asli file dari pengguna tidak dipakai demi keamanan. |
| 2026-11-28 | Tanggal mulai tanaman dibatasi 7 hari lalu sampai 30 hari ke depan | Mencegah ratusan tugas langsung berstatus terlewat. |
| 2026-11-28 | Tambah endpoint hapus tanaman dan hapus jurnal | Memudahkan pengujian dan memperbaiki salah input. |

---

## 15. Batasan yang diketahui

- **Akurasi AI terbatas.** LLM tetap bisa memberi informasi yang keliru (halusinasi). Komponen `AiNotice` menampilkan label _"Saran ini dihasilkan AI. Sesuaikan dengan kondisi tanamanmu."_ di setiap hasil AI.
- **Wajib internet.** Tanpa internet, fitur AI tidak berjalan (fitur lain tetap jalan). Siapkan akun demo dari `seed.sql` untuk presentasi.
- **Kuota harian.** Free tier: 15 request/menit dan 500 request/hari per model per project. Retry juga memakai kuota. Kuota di-reset sekitar pukul 15.00–16.00 WITA.
- **Privasi free tier.** Di free tier, Google boleh memakai input dan output untuk meningkatkan modelnya, dan reviewer manusia bisa membacanya. Jangan masukkan data pribadi sungguhan.
- **Model bisa berubah atau dihentikan.** Nama model diatur di `.env`, jadi cukup diganti di sana jika suatu saat model tidak tersedia.
- **Hanya berjalan lokal.** Website belum di-deploy, dan setiap anggota perlu menjalankan MySQL (Laragon) sendiri.
- **Data tidak otomatis sama antar laptop.** Setiap anggota punya database MySQL sendiri. Gunakan `schema.sql` dan `seed.sql` yang di-commit ke Git supaya struktur tabel selalu sama, dan jangan meng-commit isi database.
- **Kondisi iklim hanya disimpulkan LLM** dari teks lokasi, bukan dari data cuaca nyata.

---

## 16. Glosarium

| Istilah | Arti |
|---|---|
| **Frontend** | Bagian website yang dilihat dan digunakan pengguna di browser. |
| **Backend** | Program di server yang memproses data, mengakses database, dan memanggil AI. |
| **API / endpoint** | "Pintu" di backend yang bisa dipanggil frontend, misalnya `POST /api/auth/login`. |
| **REST** | Gaya merancang API dengan method HTTP (GET, POST, PUT, PATCH, DELETE). |
| **JSON** | Format teks untuk bertukar data, misalnya `{ "nama": "Kangkung" }`. |
| **JWT** | Token yang diberikan setelah login dan dikirim di setiap request untuk membuktikan identitas pengguna. |
| **LLM** | Large Language Model, model AI yang memahami dan menghasilkan teks. |
| **Gemini API** | Layanan LLM dari Google yang dipanggil lewat internet dengan API key. |
| **API key** | "Kunci" rahasia untuk memakai layanan API. Hanya disimpan di backend (`.env`). |
| **Kuota / rate limit** | Batas jumlah request ke API per menit atau per hari. |
| **Structured output** | Fitur Gemini untuk memaksa jawaban mengikuti bentuk JSON (schema) tertentu. |
| **Prompt** | Instruksi dan data yang dikirim ke LLM. |
| **Halusinasi** | Saat LLM menghasilkan informasi yang terdengar meyakinkan tetapi salah. |
| **Fallback** | Rencana cadangan ketika proses utama gagal. |
| **Care journey** | Rangkaian fase dan tugas perawatan tanaman dari awal tanam hingga panen (atau perawatan rutin untuk tanaman hias). |
| **MVP** | Minimum Viable Product, versi paling sederhana yang sudah bisa dipakai. |
| **CRUD** | Create, Read, Update, Delete: operasi dasar pada data. |
| **MySQL** | Sistem database relasional berbasis server; data disimpan dalam tabel dan diakses dengan bahasa SQL. |
| **Connection pool** | Kumpulan koneksi database yang dipakai ulang supaya backend tidak membuka koneksi baru di setiap request. |
| **SQL injection** | Serangan dengan menyisipkan perintah SQL lewat input pengguna; dicegah dengan placeholder `?` (prepared statement). |
