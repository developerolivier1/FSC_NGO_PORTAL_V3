-- =====================================================
-- PHASE 2: PAYMENT & DONATION SYSTEM
-- Database Schema Updates
-- =====================================================

-- 1. Payment Methods Configuration
CREATE TABLE IF NOT EXISTS payment_methods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    method_key VARCHAR(50) NOT NULL UNIQUE,
    method_name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_test BOOLEAN DEFAULT TRUE,
    config_json JSON,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_key (method_key),
    INDEX idx_active (is_active)
);

-- 2. Currency Configuration
CREATE TABLE IF NOT EXISTS currencies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    currency_code VARCHAR(3) NOT NULL UNIQUE,
    currency_name VARCHAR(100) NOT NULL,
    currency_symbol VARCHAR(10) NOT NULL,
    exchange_rate DECIMAL(15, 8) DEFAULT 1,
    is_default BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_code (currency_code)
);

-- 3. Subscription Plans (for recurring donations)
CREATE TABLE IF NOT EXISTS subscription_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plan_name VARCHAR(100) NOT NULL,
    plan_key VARCHAR(50) NOT NULL UNIQUE,
    interval_type ENUM('daily', 'weekly', 'monthly', 'yearly') DEFAULT 'monthly',
    interval_count INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    discount_percentage DECIMAL(5, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_key (plan_key)
);

-- 4. Enhanced Donations Table
ALTER TABLE donations 
ADD COLUMN currency VARCHAR(3) DEFAULT 'USD',
ADD COLUMN payment_method_key VARCHAR(50),
ADD COLUMN stripe_payment_intent_id VARCHAR(255),
ADD COLUMN stripe_customer_id VARCHAR(255),
ADD COLUMN paypal_transaction_id VARCHAR(255),
ADD COLUMN is_recurring BOOLEAN DEFAULT FALSE,
ADD COLUMN subscription_id INT,
ADD COLUMN recurring_interval VARCHAR(20),
ADD COLUMN next_billing_date DATE,
ADD COLUMN payment_response TEXT,
ADD COLUMN receipt_url VARCHAR(500);

-- 5. Payment Intents (for Stripe)
CREATE TABLE IF NOT EXISTS payment_intents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    donation_id INT,
    payment_intent_id VARCHAR(255) UNIQUE,
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status ENUM('pending', 'processing', 'succeeded', 'failed', 'cancelled') DEFAULT 'pending',
    payment_method VARCHAR(50),
    client_secret VARCHAR(255),
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_donation (donation_id),
    INDEX idx_payment_intent (payment_intent_id)
);

-- 6. Donation Receipts
CREATE TABLE IF NOT EXISTS donation_receipts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    donation_id INT NOT NULL,
    receipt_number VARCHAR(50) UNIQUE,
    receipt_type ENUM('donation', 'tax') DEFAULT 'donation',
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pdf_url VARCHAR(500),
    FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE CASCADE,
    INDEX idx_donation (donation_id),
    INDEX idx_number (receipt_number)
);

-- 7. Program Fundraising Goals
ALTER TABLE programs 
ADD COLUMN funding_goal DECIMAL(12, 2) DEFAULT 0,
ADD COLUMN start_date DATE,
ADD COLUMN end_date DATE,
ADD COLUMN is_featured BOOLEAN DEFAULT FALSE;

-- 8. Donation Milestones
CREATE TABLE IF NOT EXISTS donation_milestones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    program_id INT,
    milestone_amount DECIMAL(12, 2) NOT NULL,
    milestone_name VARCHAR(100),
    achieved_at DATETIME,
    notified BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE CASCADE,
    INDEX idx_program (program_id)
);

-- Insert Default Currencies
INSERT INTO currencies (currency_code, currency_name, currency_symbol, exchange_rate, is_default, is_active) VALUES
('USD', 'US Dollar', '$', 1.00000000, TRUE, TRUE),
('EUR', 'Euro', '€', 0.92000000, FALSE, TRUE),
('GBP', 'British Pound', '£', 0.79000000, FALSE, TRUE),
('PHP', 'Philippine Peso', '₱', 56.00000000, FALSE, TRUE),
('INR', 'Indian Rupee', '₹', 83.00000000, FALSE, TRUE);

-- Insert Default Payment Methods
INSERT INTO payment_methods (method_key, method_name, display_order, is_active, is_test) VALUES
('stripe', 'Credit/Debit Card', 1, TRUE, TRUE),
('paypal', 'PayPal', 2, TRUE, TRUE),
('bank_transfer', 'Bank Transfer', 3, FALSE, TRUE),
('cash', 'Cash/Check', 4, FALSE, FALSE);

-- Insert Default Subscription Plans
INSERT INTO subscription_plans (plan_name, plan_key, interval_type, interval_count, is_active) VALUES
('Monthly', 'monthly', 'monthly', 1, TRUE),
('Quarterly', 'quarterly', 'monthly', 3, TRUE),
('Yearly', 'yearly', 'yearly', 1, TRUE);

-- Update admin_settings with payment configuration
INSERT INTO admin_settings (setting_key, setting_value, setting_type, description) VALUES
('default_currency', 'USD', 'string', 'Default currency for donations'),
('enable_stripe', 'true', 'boolean', 'Enable Stripe payments'),
('enable_paypal', 'false', 'boolean', 'Enable PayPal payments'),
('enable_recurring', 'true', 'boolean', 'Enable recurring donations'),
('min_donation_amount', '5', 'number', 'Minimum donation amount'),
('receipt_prefix', 'FSC', 'string', 'Receipt number prefix'),
('tax_deductible', 'true', 'boolean', 'Enable tax deductible receipts'),
('organization_name', 'FSC NGO', 'string', 'Organization name for receipts'),
('organization_address', '123 NGO Street, City, Country', 'string', 'Organization address for receipts');