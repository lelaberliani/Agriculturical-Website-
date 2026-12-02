-- =====================================================================
-- Skema database Kebun Pemula (MySQL 8)
-- Jalankan dari folder server:  mysql -u root < src/db/schema.sql
-- (Laragon: password root kosong, jadi tidak perlu -p)
--
-- File ini AMAN dijalankan ulang: tabel yang sudah ada tidak akan dihapus.
-- Untuk mengulang dari nol, jalankan dulu:  DROP DATABASE kebun_pemula;
--
-- Jika mengubah tabel/kolom, perbarui README bagian 8 (ERD) terlebih dahulu.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS kebun_pemula
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kebun_pemula;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS garden_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  location VARCHAR(255) NOT NULL,
  land_type ENUM('balkon','pekarangan','pot_dalam_ruangan','lainnya') NOT NULL,
  sunlight ENUM('penuh','sebagian','sedikit') NOT NULL,
  -- Nilai diatur di server/src/utils/constants.js
  free_time VARCHAR(50) NOT NULL,
  experience_level VARCHAR(50) NOT NULL,
  budget VARCHAR(50) NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS plants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  plant_name VARCHAR(100) NOT NULL,
  -- Jenis tanaman; 'hias' tidak punya masa panen
  plant_type ENUM('sayur','buah','herbal','hias','lainnya') NOT NULL DEFAULT 'lainnya',
  nickname VARCHAR(100),
  planting_location VARCHAR(255) NOT NULL,
  -- 'completed' = sudah panen (sayur/buah/herbal) atau perjalanan selesai (hias)
  status ENUM('growing','completed','failed') NOT NULL DEFAULT 'growing',
  risk_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  care_journey_json JSON NOT NULL,
  start_date DATE NOT NULL,
  lesson_summary TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_plants_user (user_id, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plant_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  phase VARCHAR(100),
  due_date DATE NOT NULL,
  status ENUM('pending','done','skipped') NOT NULL DEFAULT 'pending',
  completed_at DATETIME NULL,
  FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE,
  INDEX idx_tasks_due (plant_id, due_date, status)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Tabel untuk fitur tambahan (jurnal dan evaluasi).
-- Sudah dibuat sekarang supaya skema tidak perlu diubah nanti.
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS journal_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plant_id INT NOT NULL,
  note TEXT NOT NULL,
  photo_path VARCHAR(255),
  has_problem BOOLEAN NOT NULL DEFAULT FALSE,
  ai_advice TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS evaluations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plant_id INT NOT NULL,
  summary TEXT NOT NULL,
  suggested_changes_json JSON,
  accepted BOOLEAN NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
) ENGINE=InnoDB;
