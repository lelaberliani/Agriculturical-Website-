# 🧪 Panduan uji Kebun Pemula

Ikuti skenario di bawah secara berurutan. Centang setiap langkah yang hasilnya **sesuai harapan**. Jika ada yang tidak sesuai, catat **nomor langkah**, **apa yang terjadi**, dan ambil **screenshot browser + terminal backend**.

Perkiraan waktu: 30–45 menit. Perkiraan pemakaian kuota AI: ±20 request (dari 500 per hari).

---

## 0. Persiapan (wajib, sekali)

Ada library baru (`multer` untuk upload foto), jadi backend perlu `npm install` lagi.

**Terminal 1 — backend:**
```powershell
cd C:\Users\jayak\Projects\agriculture\server
npm install
cmd /c "mysql -u root < src\db\seed.sql"
npm run dev
```
`seed.sql` mengembalikan akun demo ke kondisi awal (tanaman lain milik akun demo ikut terhapus; akun lain tidak terpengaruh).

**Terminal 2 — frontend:**
```powershell
cd C:\Users\jayak\Projects\agriculture\client
npm run dev
```

- [ ] 0.1 Laragon menyala (Start All)
- [ ] 0.2 Terminal backend menampilkan `✅ Terhubung ke database "kebun_pemula"`
- [ ] 0.3 http://localhost:3000/api/health menampilkan `"database":"ok"` dan `"ai_configured":true`
- [ ] 0.4 http://localhost:5173 terbuka dan menampilkan halaman login

---

## A. Login dan dashboard (akun demo)

Login dengan `demo@kebunpemula.test` / `demo12345`.

- [ ] A.1 Login dengan password salah → muncul pesan merah "Email atau password salah"
- [ ] A.2 Login dengan password benar → masuk ke **Dashboard**
- [ ] A.3 Ada banner biru **"Sudah seminggu! Saatnya evaluasi Kangkung Balkon"**
- [ ] A.4 Bagian **Terlewat** berisi 1 tugas "Siram media tanam" dengan label tanggal kemarin
- [ ] A.5 Bagian **Hari ini** berisi 3 tugas (2 milik Kangkung Balkon, 1 milik Si Hijau)
- [ ] A.6 Ada 2 kartu tanaman: **Kangkung Balkon** (ada label "Perlu evaluasi") dan **Si Hijau**

## B. Tracking harian (Flow 7)

- [ ] B.1 Klik kotak centang "Siram tanaman" → tercoret, angka "x/3 selesai" dan progres bar bertambah
- [ ] B.2 Klik **Lewati** pada "Beri pupuk organik cair" → tercoret dengan label "Dilewati" dan muncul tombol **Batal**
- [ ] B.3 Tekan **F5** (refresh) → status centang dan lewati tetap tersimpan
- [ ] B.4 Klik centang yang sudah tercentang → centang batal
- [ ] B.5 Persentase di kartu tanaman ikut berubah

## C. Tambah tanaman — jalur "Belum punya pilihan" (Flow 5 → 6)

Klik **+ Tambah tanaman**.

- [ ] C.1 Lokasi tanam terisi otomatis dari profil
- [ ] C.2 Klik **Belum** → pilih ketiga preferensi → **Cari rekomendasi** → muncul 3 kartu dengan nama, alasan, tingkat kesulitan, waktu panen, dan biaya
- [ ] C.3 Klik **Belum ada yang cocok, minta opsi lain** → 3 tanaman yang **berbeda** dari sebelumnya
- [ ] C.4 Klik **Pilih** salah satu → masuk ke **Jadwal perawatan**, muncul pratinjau fase berurutan dengan tugas, frekuensi ("Setiap hari", dan sebagainya), dan tips
- [ ] C.5 Klik **Minta buat ulang**, tulis "tugasnya dikurangi" → **Buat ulang jadwal** → pratinjau berubah
- [ ] C.6 Isi nama panggilan, biarkan tanggal hari ini → **Simpan dan mulai merawat** → pindah ke halaman detail tanaman dengan pesan hijau "Tanaman tersimpan!"
- [ ] C.7 Kembali ke Dashboard → tanaman baru muncul di **Tanamanku**, dan tugas hari ini-nya muncul di daftar tugas

## D. Tambah tanaman — jalur "Sudah punya pilihan" (Flow 4)

- [ ] D.1 Ketik nama yang bukan tanaman, misalnya `meja belajar` → pesan bahwa nama tidak dikenali, form tetap terbuka
- [ ] D.2 Ketik tanaman yang cocok dengan profilmu (misalnya `kangkung`) → kotak hijau "cocok untukmu" + tombol **Lanjut buat jadwal**
- [ ] D.3 Ubah lokasi tanam di langkah awal menjadi `kamar tanpa jendela`, lalu ketik `cabai rawit` → kotak kuning "kurang cocok" + alasan + 3 alternatif
- [ ] D.4 Klik **Ganti tanaman** → hasil hilang dan input kosong
- [ ] D.5 Ulangi D.3, lalu klik **Tetap tanam ... (dengan risiko)** → pratinjau jadwal menampilkan peringatan kuning berisi alasan risiko
- [ ] D.6 Simpan → di halaman detail muncul "⚠️ Ditanam dengan risiko"
- [ ] D.7 Ulangi sekali lagi, kali ini pilih salah satu **alternatif** → langsung masuk ke pratinjau jadwal untuk alternatif itu (boleh klik **Batal**)

## E. Detail tanaman

Buka salah satu tanaman dari dashboard.

- [ ] E.1 Kepala halaman menampilkan lokasi, tanggal mulai, umur ("Hari ke-…"), dan progres
- [ ] E.2 Tab **Jadwal → Mendatang**: tugas dikelompokkan per tanggal; hanya tugas hari ini (dan sebelumnya) yang bisa dicentang
- [ ] E.3 Tab **Jadwal → Riwayat**: tugas yang sudah selesai/dilewati
- [ ] E.4 Tab **Fase & tips**: fase yang sedang berjalan ditandai "Sekarang"

## F. Jurnal (Flow 7)

Di tab **Jurnal** tanaman mana saja yang masih tumbuh:

- [ ] F.1 Tulis catatan tanpa centang "Ada masalah" → tersimpan, tanpa saran AI
- [ ] F.2 Tulis "Daun bawah menguning dan tanah masih basah", **lampirkan foto** (JPG/PNG), centang **Ada masalah** → tersimpan dengan foto, garis merah di kiri, dan kotak **Saran penanganan** (penyebab, langkah, tingkat urgensi)
- [ ] F.3 Klik foto → terbuka di tab baru
- [ ] F.4 Coba lampirkan file lebih dari 3 MB → muncul pesan ukuran maksimal
- [ ] F.5 Klik **Hapus** pada salah satu catatan → konfirmasi → catatan hilang

## G. Evaluasi mingguan (Flow 8)

Dari banner di Dashboard, klik **Evaluasi sekarang** (membuka tab Evaluasi Kangkung Balkon).

- [ ] G.1 Klik **Evaluasi sekarang** → muncul ringkasan progres
- [ ] G.2 Jika ada usulan perubahan: daftar usulan + tombol **Terima usulan** dan **Tolak, jadwal tetap**. Jika tidak ada: "Jadwal sudah sesuai"
- [ ] G.3 Klik **Terima usulan** → pesan "Jadwal diperbarui (… tugas mendatang dijadwalkan ulang)"; cek tab Jadwal → frekuensi tugas itu berubah
- [ ] G.4 Kembali ke Dashboard → banner evaluasi untuk Kangkung Balkon **hilang**

## H. Selesai / gagal dan arsip (Flow 8)

Pakai tanaman yang dibuat di skenario C atau D.

- [ ] H.1 Di bagian **Kelola tanaman**, klik **Tandai sudah panen** (untuk tanaman hias: **Tandai perjalanan selesai**) → muncul konfirmasi
- [ ] H.2 Klik **Ya, arsipkan** → status berubah "Selesai", muncul kartu **Perjalanan selesai** berisi ringkasan, hal yang sudah baik, hal yang perlu diperbaiki, dan saran berikutnya
- [ ] H.3 Tugas tanaman ini tidak lagi muncul di Dashboard
- [ ] H.4 Di Dashboard, tanaman muncul di **Arsip tanaman** (klik untuk membuka)
- [ ] H.5 Ulangi dengan tanaman lain dan pilih **Tandai gagal / mati** → kartu "Pelajaran dari tanaman ini"
- [ ] H.6 Klik **Hapus tanaman** → konfirmasi → kembali ke Dashboard dan tanaman hilang

## I. Akun baru dan profil (Flow 2)

Klik **Keluar**, lalu **Daftar di sini**.

- [ ] I.1 Daftar dengan data kosong/salah → pesan merah per field
- [ ] I.2 Daftar dengan email yang sudah dipakai → "Email sudah terdaftar"
- [ ] I.3 Daftar dengan benar → langsung ke form profil berkebun
- [ ] I.4 Klik Simpan tanpa mengisi → semua field kosong ditandai merah
- [ ] I.5 Isi lengkap → Simpan → masuk Dashboard yang kosong ("Belum ada tanaman")
- [ ] I.6 Menu **Profil** → form terisi data tadi → ubah satu pilihan → simpan → kembali ke Dashboard
- [ ] I.7 Akun baru **tidak bisa** melihat tanaman milik akun demo. Sebelum keluar dari akun demo, salin alamat halaman detail salah satu tanamannya (misalnya `http://localhost:5173/plants/12`), lalu buka alamat itu dengan akun baru → muncul "Tanaman tidak ditemukan"

## J. Ketahanan

- [ ] J.1 Refresh halaman di mana saja → tetap login
- [ ] J.2 Matikan backend (Ctrl+C di terminal 1), lalu klik sesuatu di website → pesan "Tidak bisa terhubung ke server". Nyalakan lagi dengan `npm run dev`
- [ ] J.3 Buka website di ukuran HP (F12 → ikon HP / *Toggle device toolbar*) → tampilan tidak terpotong dan tidak perlu menggeser ke samping

---

## Melaporkan hasil

Kirim daftar nomor langkah yang **gagal** beserta screenshot, dan daftar hal yang ingin **diubah** (tampilan, teks, alur, atau fitur). Contoh:

```
Gagal:
- F.2: foto tidak muncul (screenshot terlampir)
Ingin diubah:
- Warna tombol utama lebih terang
- Rekomendasi tanaman menampilkan 5, bukan 3
```
