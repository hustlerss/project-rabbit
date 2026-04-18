-- ============================================================
--  Project Rabbit – Complete Database Schema
--  Run this file ONCE in phpMyAdmin or MySQL CLI:
--    mysql -u root -p < database.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS kanak_digifex_project_mart
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE kanak_digifex_project_mart;

-- ── USERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(120)        NOT NULL,
  email        VARCHAR(120) UNIQUE NOT NULL,
  phone        VARCHAR(15)         DEFAULT '',
  password     VARCHAR(255)        NOT NULL,
  created_at   DATETIME            DEFAULT CURRENT_TIMESTAMP
);

-- ── ADMINS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admins (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(60)  UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- Default admin: username=admin  password=admin123 (bcrypt hash)
INSERT IGNORE INTO admins (username, password)
VALUES ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
-- ⚠️  Change password immediately after first login!

-- ── ORDERS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                   INT AUTO_INCREMENT PRIMARY KEY,
  user_id              INT           NOT NULL,
  project_id           INT           NOT NULL,
  project_type         VARCHAR(40)   NOT NULL,
  amount               DECIMAL(10,2) NOT NULL,
  razorpay_order_id    VARCHAR(100)  DEFAULT '',
  razorpay_payment_id  VARCHAR(100)  DEFAULT '',
  status               ENUM('paid','pending','failed') DEFAULT 'pending',
  created_at           DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── CATEGORIES ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  image       VARCHAR(255) DEFAULT '',
  price       DECIMAL(10,2) DEFAULT 0,
  description TEXT,
  link        VARCHAR(255) DEFAULT '',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── COMMENTS / CONTACT ────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(120) NOT NULL,
  message    TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── READY PROJECTS ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ready_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectCategory    VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── MINI PROJECTS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mini_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectCategory    VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── BUNDLE PROJECTS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS bundle_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectCategory    VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Documentation      VARCHAR(255) DEFAULT '',
  PPT                VARCHAR(255) DEFAULT '',
  Report             VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── CUSTOMIZED PROJECTS ───────────────────────────────────
CREATE TABLE IF NOT EXISTS customized_projects (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  email       VARCHAR(120) NOT NULL,
  phone       VARCHAR(15)  DEFAULT '',
  technology  VARCHAR(200) DEFAULT '',
  description TEXT,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── ROADMAPS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roadmaps (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  title             VARCHAR(200) NOT NULL,
  short_description TEXT,
  image             VARCHAR(255) DEFAULT '',
  category          VARCHAR(100) DEFAULT '',
  duration          VARCHAR(50)  DEFAULT '',
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── ECOMMERCE PROJECTS ────────────────────────────────────
CREATE TABLE IF NOT EXISTS ecommerce_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectCategory    VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── WEB DEVELOPMENT PROJECTS ──────────────────────────────
CREATE TABLE IF NOT EXISTS web_development_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectCategory    VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Technologies       VARCHAR(200) DEFAULT '',
  Compatibility      VARCHAR(100) DEFAULT '',
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── FULLSTACK PROJECTS ────────────────────────────────────
CREATE TABLE IF NOT EXISTS fullstack_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectCategory    VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── MOBILE PROJECTS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS mobile_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectCategory    VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── AI / ML / IoT PROJECTS ────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectType        VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── DATA SCIENCE PROJECTS ─────────────────────────────────
CREATE TABLE IF NOT EXISTS ds_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── GAMING PROJECTS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS gaming_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── CYBER SECURITY PROJECTS ───────────────────────────────
CREATE TABLE IF NOT EXISTS cyber_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── BLOCKCHAIN PROJECTS ───────────────────────────────────
CREATE TABLE IF NOT EXISTS blockchain_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── CLOUD / DEVOPS PROJECTS ───────────────────────────────
CREATE TABLE IF NOT EXISTS cloud_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectType        VARCHAR(100) DEFAULT '',
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── E-LEARNING PROJECTS ───────────────────────────────────
CREATE TABLE IF NOT EXISTS elearning_projects (
  ProjectID          INT AUTO_INCREMENT PRIMARY KEY,
  ProjectTitle       VARCHAR(200) NOT NULL,
  ProjectDescription TEXT,
  ProjectImage       VARCHAR(255) DEFAULT '',
  ProjectZIPFile     VARCHAR(255) DEFAULT '',
  Price              DECIMAL(10,2) DEFAULT 0,
  Rating             DECIMAL(3,1) DEFAULT 4.0,
  Author             VARCHAR(100) DEFAULT '',
  created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Done!
SELECT 'Database setup complete!' AS Status;
