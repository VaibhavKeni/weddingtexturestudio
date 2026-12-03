-- Run this in MySQL Workbench or phpMyAdmin

CREATE DATABASE IF NOT EXISTS weddingtexturestudio;
USE weddingtexturestudio;

-- Enquiries from contact form
CREATE TABLE IF NOT EXISTS enquiries (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(150)  NOT NULL,
  phone      VARCHAR(20),
  event_date DATE,
  service    VARCHAR(100),
  message    TEXT          NOT NULL,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  names      VARCHAR(100)  NOT NULL,
  location   VARCHAR(100),
  text       TEXT          NOT NULL,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- Weddings gallery
CREATE TABLE IF NOT EXISTS weddings (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  slug       VARCHAR(100) NOT NULL UNIQUE,
  names      VARCHAR(100) NOT NULL,
  location   VARCHAR(100),
  event_date VARCHAR(50),
  cover      TEXT,
  photos     LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Couple shoots gallery
CREATE TABLE IF NOT EXISTS couple_shoots (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  slug       VARCHAR(100) NOT NULL UNIQUE,
  names      VARCHAR(100) NOT NULL,
  location   VARCHAR(100),
  event_date VARCHAR(50),
  cover      TEXT,
  photos     LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Wedding films gallery
CREATE TABLE IF NOT EXISTS wedding_films (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  slug       VARCHAR(100) NOT NULL UNIQUE,
  names      VARCHAR(100) NOT NULL,
  location   VARCHAR(100),
  event_date VARCHAR(50),
  cover      TEXT,
  duration   VARCHAR(20),
  films      LONGTEXT,
  photos     LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admins (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(50)  NOT NULL UNIQUE,
  email      VARCHAR(150) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- App settings (key-value)
CREATE TABLE IF NOT EXISTS settings (
  `key`   VARCHAR(100) NOT NULL PRIMARY KEY,
  `value` TEXT
);

-- Add drive_folder_link column (run if tables already exist)
ALTER TABLE weddings ADD COLUMN IF NOT EXISTS drive_folder_link TEXT;
ALTER TABLE couple_shoots ADD COLUMN IF NOT EXISTS drive_folder_link TEXT;
ALTER TABLE wedding_films ADD COLUMN IF NOT EXISTS drive_folder_link TEXT;

-- Sample data
INSERT INTO testimonials (names, location, text) VALUES
('Priya & Arjun',  'Mumbai',    'Wedding Texture Studio captured our day beyond our imagination. Every photo tells a story.'),
('Sneha & Rahul',  'Delhi',     'Absolutely professional and so easy to work with. The most candid, beautiful moments.'),
('Meera & Karan',  'Bangalore', 'The pre-wedding shoot was magical. They made us feel so comfortable.');
