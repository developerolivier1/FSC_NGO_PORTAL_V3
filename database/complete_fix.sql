-- Complete Fix for FSC NGO Portal V3 Database
-- Run this entire script in phpMyAdmin SQL tab

USE fsc_ngo_portal_v3;

-- Create password_resets table if it doesn't exist
CREATE TABLE IF NOT EXISTS password_resets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_token (token)
);

-- Fix admin password (password: admin123)
UPDATE users 
SET password = '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa' 
WHERE email = 'admin@fscngo.org';

-- Insert admin if not exists
INSERT IGNORE INTO users (name, email, password, role) 
VALUES ('Admin User', 'admin@fscngo.org', '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa', 'admin');

-- Show users to confirm
SELECT '=== USERS TABLE ===' as '';
SELECT id, name, email, role, is_active FROM users;

-- Show all tables
SELECT '=== ALL TABLES ===' as '';
SHOW TABLES;

SELECT '=== FIX COMPLETED ===' as '';
