-- =====================================================
-- PHASE 3: CONTENT & EVENTS SYSTEM
-- Database Schema Updates
-- =====================================================

-- 1. Content Version History
CREATE TABLE IF NOT EXISTS content_versions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content_type ENUM('article', 'program', 'event') NOT NULL,
    content_id INT NOT NULL,
    version_number INT NOT NULL,
    title VARCHAR(255),
    content TEXT,
    changes_summary TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_content (content_type, content_id),
    INDEX idx_version (content_type, content_id, version_number)
);

-- 2. Content Schedule
ALTER TABLE articles 
ADD COLUMN scheduled_publish_at DATETIME,
ADD COLUMN scheduled_unpublish_at DATETIME;

ALTER TABLE programs 
ADD COLUMN scheduled_publish_at DATETIME,
ADD COLUMN scheduled_unpublish_at DATETIME;

ALTER TABLE events 
ADD COLUMN scheduled_publish_at DATETIME,
ADD COLUMN scheduled_unpublish_at DATETIME;

-- 3. Event Registration
CREATE TABLE IF NOT EXISTS event_registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT,
    guest_name VARCHAR(255),
    guest_email VARCHAR(255),
    guest_phone VARCHAR(50),
    status ENUM('registered', 'waitlist', 'cancelled', 'attended') DEFAULT 'registered',
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_event (event_id),
    INDEX idx_user (user_id),
    INDEX idx_email (guest_email)
);

-- 4. Event Capacity
ALTER TABLE events 
ADD COLUMN capacity INT DEFAULT 0,
ADD COLUMN allow_waitlist BOOLEAN DEFAULT TRUE,
ADD COLUMN location VARCHAR(255),
ADD COLUMN is_virtual BOOLEAN DEFAULT FALSE,
ADD COLUMN virtual_link VARCHAR(500),
ADD COLUMN start_time TIME,
ADD COLUMN end_time TIME;

-- 5. Content Search Index
CREATE TABLE IF NOT EXISTS content_search (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content_type VARCHAR(50) NOT NULL,
    content_id INT NOT NULL,
    title VARCHAR(500),
    content_text TEXT,
    searchable_text TEXT,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_content (content_type, content_id),
    FULLTEXT KEY search_idx (title, searchable_text),
    INDEX idx_content (content_type, content_id)
);

-- 6. Content Categories Extended
ALTER TABLE categories 
ADD COLUMN parent_id INT,
ADD COLUMN slug VARCHAR(255) UNIQUE,
ADD COLUMN icon VARCHAR(50),
ADD COLUMN color VARCHAR(20),
ADD COLUMN display_order INT DEFAULT 0,
ADD FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL;

-- 7. Auto-save Drafts
CREATE TABLE IF NOT EXISTS content_drafts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content_type ENUM('article', 'program', 'event') NOT NULL,
    content_id INT,
    user_id INT NOT NULL,
    draft_data JSON NOT NULL,
    auto_saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_content (content_type, content_id, user_id)
);

-- 8. Newsletter Subscribers
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at DATETIME,
    INDEX idx_email (email)
);

-- 9. Volunteer Management
CREATE TABLE IF NOT EXISTS volunteers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    skills TEXT,
    availability TEXT,
    status ENUM('pending', 'active', 'inactive') DEFAULT 'pending',
    notes TEXT,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_email (email),
    INDEX idx_status (status)
);

-- 10. Volunteer Opportunities
CREATE TABLE IF NOT EXISTS volunteer_opportunities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    required_skills TEXT,
    location VARCHAR(255),
    start_date DATE,
    end_date DATE,
    hours_required INT,
    slots_available INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
);

-- Insert Default Newsletter Settings
INSERT INTO admin_settings (setting_key, setting_value, setting_type, description) VALUES
('content_versioning', 'true', 'boolean', 'Enable content version history'),
('auto_save_interval', '30', 'number', 'Auto-save draft interval in seconds'),
('event_default_capacity', '50', 'number', 'Default event capacity'),
('allow_waitlist', 'true', 'boolean', 'Allow event waitlist'),
('newsletter_enabled', 'true', 'boolean', 'Enable newsletter subscription'),
('volunteer_enabled', 'true', 'boolean', 'Enable volunteer management');