-- Database Schema for Lomba 17 Agustus RT/RW 02/05
CREATE DATABASE IF NOT EXISTS `lomba_17_agustus` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `lomba_17_agustus`;

-- 1. Users Table (Admin authentication)
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Contests Table (Daftar Lomba)
CREATE TABLE IF NOT EXISTS `contests` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `category` VARCHAR(50) DEFAULT 'Umum', -- e.g. Anak-anak, Dewasa, Umum
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Participants Table (Data Pendaftar)
CREATE TABLE IF NOT EXISTS `participants` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `age` INT NOT NULL,
  `rt_rw` VARCHAR(20) NOT NULL,
  `contest_id` INT NOT NULL,
  `status` ENUM('pending', 'verified') DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_participant_contest` FOREIGN KEY (`contest_id`) REFERENCES `contests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Matches Table (Bagan Tanding Single Elimination)
CREATE TABLE IF NOT EXISTS `matches` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `contest_id` INT NOT NULL,
  `round` INT NOT NULL, -- 1 for first round, 2 for second, etc.
  `match_number` INT NOT NULL, -- index of match in the current round
  `player1_id` INT NULL,
  `player2_id` INT NULL,
  `winner_id` INT NULL,
  `next_match_id` INT NULL,
  `player1_from_match_id` INT NULL,
  `player2_from_match_id` INT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_match_contest` FOREIGN KEY (`contest_id`) REFERENCES `contests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_match_player1` FOREIGN KEY (`player1_id`) REFERENCES `participants` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_match_player2` FOREIGN KEY (`player2_id`) REFERENCES `participants` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_match_winner` FOREIGN KEY (`winner_id`) REFERENCES `participants` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_match_next` FOREIGN KEY (`next_match_id`) REFERENCES `matches` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_match_player1_from` FOREIGN KEY (`player1_from_match_id`) REFERENCES `matches` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_match_player2_from` FOREIGN KEY (`player2_from_match_id`) REFERENCES `matches` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 5. Certificate Templates Table (Konfigurasi Sertifikat per Lomba)
CREATE TABLE IF NOT EXISTS `certificate_templates` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `contest_id` INT NOT NULL UNIQUE,
  `image_path` VARCHAR(255) NOT NULL,
  `name_x` INT DEFAULT 400,
  `name_y` INT DEFAULT 300,
  `name_font_size` INT DEFAULT 36,
  `name_color` VARCHAR(20) DEFAULT '#DE2027',
  `contest_x` INT DEFAULT 400,
  `contest_y` INT DEFAULT 400,
  `contest_font_size` INT DEFAULT 28,
  `contest_color` VARCHAR(20) DEFAULT '#000000',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_template_contest` FOREIGN KEY (`contest_id`) REFERENCES `contests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
