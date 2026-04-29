-- SMS Logs Table for FSC NGO Portal V3
-- Run this in phpMyAdmin

USE fsc_ngo_portal_v3;

-- Create sms_logs table
CREATE TABLE IF NOT EXISTS sms_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    to_number VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    subject VARCHAR(255),
    status ENUM('sent', 'failed', 'pending') DEFAULT 'sent',
    provider VARCHAR(50),
    message_id VARCHAR(255),
    error_message TEXT,
    user_id INT DEFAULT NULL,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert admin phone setting
INSERT INTO site_settings (setting_key, setting_value) 
VALUES ('admin_phone', '+1234567890') 
ON DUPLICATE KEY UPDATE setting_value = '+1234567890';

-- Insert SMS enabled setting
INSERT INTO site_settings (setting_key, setting_value) 
VALUES ('sms_enabled', 'true') 
ON DUPLICATE KEY UPDATE setting_value = 'true';

SELECT 'SMS table created successfully!' as status;
