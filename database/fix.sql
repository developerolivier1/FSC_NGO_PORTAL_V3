-- Fix script for FSC NGO Portal V3
-- Run this in phpMyAdmin SQL tab

USE fsc_ngo_portal_v3;

-- Check if password_resets table exists, if not create it
CREATE TABLE IF NOT EXISTS password_resets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_token (token)
);

-- Fix admin password if needed (password: admin123)
UPDATE users 
SET password = '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa' 
WHERE email = 'admin@fscngo.org';

-- Insert admin if not exists
INSERT IGNORE INTO users (name, email, password, role) 
VALUES ('Admin User', 'admin@fscngo.org', '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa', 'admin');

-- Ensure donations table has required columns
ALTER TABLE donations 
MODIFY COLUMN program_id INT NULL,
MODIFY COLUMN user_id INT NULL;

-- Show results
SELECT 'Database fix completed!' as status;
SELECT id, name, email, role FROM users;
