-- =====================================================================
-- Data contoh untuk testing dan demo presentasi.
-- Jalankan SETELAH schema.sql:  mysql -u root < src/db/seed.sql
--
-- Akun demo:  email    demo@kebunpemula.test
--             password demo12345
--
-- Aman dijalankan ulang: akun demo lama dihapus dulu (beserta tanaman
-- dan tugasnya, karena ON DELETE CASCADE), lalu dibuat ulang.
-- Tanggal tugas dihitung relatif dari hari ini (CURDATE()).
-- =====================================================================

USE kebun_pemula;

DELETE FROM users WHERE email = 'demo@kebunpemula.test';

-- Password "demo12345" yang sudah di-hash dengan bcrypt
INSERT INTO users (name, email, password_hash)
VALUES ('Pengguna Demo', 'demo@kebunpemula.test',
        '$2b$10$CQHvS58k57YmrOjAK2Psx.wQitikIYy.K2eD.icUg0oUZu9wpZ4uK');
SET @user_id = LAST_INSERT_ID();

INSERT INTO garden_profiles (user_id, location, land_type, sunlight, free_time, experience_level, budget)
VALUES (@user_id, 'Sukawati, Gianyar, Bali (dataran rendah)', 'balkon', 'sebagian',
        '15_30_menit', 'belum_pernah', '50rb_200rb');

-- ---------------------------------------------------------------------
-- Tanaman 1: Kangkung (sayur), mulai 7 hari yang lalu
-- ---------------------------------------------------------------------
INSERT INTO plants (user_id, plant_name, plant_type, nickname, planting_location, status,
                    risk_acknowledged, care_journey_json, start_date)
VALUES (@user_id, 'Kangkung', 'sayur', 'Kangkung Balkon', 'Balkon lantai 2', 'growing', FALSE,
  '{"plant_name":"Kangkung","plant_type":"sayur","phases":[
     {"name":"Penyemaian","duration_days":7,"tasks":[
       {"title":"Siram media tanam","frequency_days":1,"description":"Jaga tanah tetap lembap, jangan sampai tergenang."}],
      "tips":["Letakkan di tempat teduh pada minggu pertama."]},
     {"name":"Pertumbuhan","duration_days":14,"tasks":[
       {"title":"Siram tanaman","frequency_days":1,"description":"Siram pagi atau sore hari."},
       {"title":"Beri pupuk organik cair","frequency_days":7,"description":"Larutkan sesuai petunjuk kemasan."}],
      "tips":["Pindahkan ke tempat yang terkena matahari pagi."]},
     {"name":"Panen","duration_days":7,"tasks":[
       {"title":"Panen kangkung","frequency_days":7,"description":"Potong batang 3 cm di atas tanah agar bisa tumbuh lagi."}],
      "tips":["Panen pagi hari agar daun tetap segar."]}]}',
  DATE_SUB(CURDATE(), INTERVAL 7 DAY));
SET @kangkung_id = LAST_INSERT_ID();

INSERT INTO tasks (plant_id, title, description, phase, due_date, status, completed_at) VALUES
(@kangkung_id, 'Siram media tanam', 'Jaga tanah tetap lembap, jangan sampai tergenang.', 'Penyemaian', DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'done', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(@kangkung_id, 'Siram media tanam', 'Jaga tanah tetap lembap, jangan sampai tergenang.', 'Penyemaian', DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'done', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(@kangkung_id, 'Siram media tanam', 'Jaga tanah tetap lembap, jangan sampai tergenang.', 'Penyemaian', DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'done', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(@kangkung_id, 'Siram media tanam', 'Jaga tanah tetap lembap, jangan sampai tergenang.', 'Penyemaian', DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'skipped', NULL),
(@kangkung_id, 'Siram media tanam', 'Jaga tanah tetap lembap, jangan sampai tergenang.', 'Penyemaian', DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'done', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(@kangkung_id, 'Siram media tanam', 'Jaga tanah tetap lembap, jangan sampai tergenang.', 'Penyemaian', DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'done', DATE_SUB(NOW(), INTERVAL 2 DAY)),
-- Tugas kemarin yang belum dikerjakan (muncul sebagai "terlewat")
(@kangkung_id, 'Siram media tanam', 'Jaga tanah tetap lembap, jangan sampai tergenang.', 'Penyemaian', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'pending', NULL),
-- Tugas hari ini
(@kangkung_id, 'Siram tanaman', 'Siram pagi atau sore hari.', 'Pertumbuhan', CURDATE(), 'pending', NULL),
(@kangkung_id, 'Beri pupuk organik cair', 'Larutkan sesuai petunjuk kemasan.', 'Pertumbuhan', CURDATE(), 'pending', NULL),
-- Tugas mendatang
(@kangkung_id, 'Siram tanaman', 'Siram pagi atau sore hari.', 'Pertumbuhan', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'pending', NULL),
(@kangkung_id, 'Siram tanaman', 'Siram pagi atau sore hari.', 'Pertumbuhan', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'pending', NULL),
(@kangkung_id, 'Siram tanaman', 'Siram pagi atau sore hari.', 'Pertumbuhan', DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'pending', NULL),
(@kangkung_id, 'Beri pupuk organik cair', 'Larutkan sesuai petunjuk kemasan.', 'Pertumbuhan', DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'pending', NULL),
(@kangkung_id, 'Panen kangkung', 'Potong batang 3 cm di atas tanah agar bisa tumbuh lagi.', 'Panen', DATE_ADD(CURDATE(), INTERVAL 14 DAY), 'pending', NULL);

-- ---------------------------------------------------------------------
-- Tanaman 2: Sirih gading (tanaman hias), mulai 3 hari yang lalu
-- ---------------------------------------------------------------------
INSERT INTO plants (user_id, plant_name, plant_type, nickname, planting_location, status,
                    risk_acknowledged, care_journey_json, start_date)
VALUES (@user_id, 'Sirih gading', 'hias', 'Si Hijau', 'Meja kamar dekat jendela', 'growing', FALSE,
  '{"plant_name":"Sirih gading","plant_type":"hias","phases":[
     {"name":"Adaptasi","duration_days":14,"tasks":[
       {"title":"Cek kelembapan tanah","frequency_days":3,"description":"Siram hanya jika 2 cm tanah bagian atas sudah kering."}],
      "tips":["Hindari sinar matahari langsung yang terik."]},
     {"name":"Perawatan rutin","duration_days":60,"tasks":[
       {"title":"Siram tanaman","frequency_days":4,"description":"Siram secukupnya, pastikan pot punya lubang drainase."},
       {"title":"Lap daun","frequency_days":14,"description":"Bersihkan debu di daun dengan kain lembap."}],
      "tips":["Potong sulur yang terlalu panjang agar tanaman lebih rimbun."]}]}',
  DATE_SUB(CURDATE(), INTERVAL 3 DAY));
SET @sirih_id = LAST_INSERT_ID();

INSERT INTO tasks (plant_id, title, description, phase, due_date, status, completed_at) VALUES
(@sirih_id, 'Cek kelembapan tanah', 'Siram hanya jika 2 cm tanah bagian atas sudah kering.', 'Adaptasi', DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'done', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(@sirih_id, 'Cek kelembapan tanah', 'Siram hanya jika 2 cm tanah bagian atas sudah kering.', 'Adaptasi', CURDATE(), 'pending', NULL),
(@sirih_id, 'Cek kelembapan tanah', 'Siram hanya jika 2 cm tanah bagian atas sudah kering.', 'Adaptasi', DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'pending', NULL),
(@sirih_id, 'Cek kelembapan tanah', 'Siram hanya jika 2 cm tanah bagian atas sudah kering.', 'Adaptasi', DATE_ADD(CURDATE(), INTERVAL 6 DAY), 'pending', NULL),
(@sirih_id, 'Cek kelembapan tanah', 'Siram hanya jika 2 cm tanah bagian atas sudah kering.', 'Adaptasi', DATE_ADD(CURDATE(), INTERVAL 9 DAY), 'pending', NULL);
