-- =====================================================
-- RWANDA DONATION SYSTEM UPDATE
-- Add FRW currency and Mobile Money support (MTN/Airtel)
-- =====================================================

-- 1. Update donations table to support Rwanda payments
ALTER TABLE donations 
MODIFY COLUMN currency VARCHAR(10) DEFAULT 'FRW',
ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS payment_reference VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS payment_provider ENUM('stripe', 'mtn', 'airtel', 'paypal') DEFAULT 'stripe',
MODIFY COLUMN payment_method VARCHAR(50) DEFAULT 'stripe',
MODIFY COLUMN payment_status ENUM('pending', 'processing', 'completed', 'failed', 'cancelled') DEFAULT 'pending';

-- 2. Create Rwanda Mobile Money transactions table
CREATE TABLE IF NOT EXISTS mobile_money_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    donation_id INT,
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    provider ENUM('mtn', 'airtel') NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'FRW',
    status ENUM('pending', 'initiated', 'processing', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    external_transaction_id VARCHAR(100),
    response_code VARCHAR(20),
    response_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    completed_at DATETIME,
    FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE SET NULL,
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_phone (phone_number),
    INDEX idx_status (status),
    INDEX idx_provider (provider)
);

-- 3. Insert default settings for Rwanda
INSERT INTO admin_settings (setting_key, setting_value, setting_type, description) VALUES
('default_currency', 'FRW', 'string', 'Default donation currency'),
('min_donation_amount', '100', 'number', 'Minimum donation amount in FRW'),
('mtn_enabled', 'true', 'boolean', 'Enable MTN Mobile Money'),
('airtel_enabled', 'true', 'boolean', 'Enable Airtel Money'),
('payment_provider', 'local', 'string', 'Payment provider: stripe, local, both')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);