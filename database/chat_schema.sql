-- Chat System Tables for FSC NGO Portal V3

USE fsc_ngo_portal_v3;

-- Add created_by column if not exists (for existing databases)
ALTER TABLE conversations ADD COLUMN created_by INT NOT NULL AFTER type;
ALTER TABLE conversations ADD CONSTRAINT fk_conversation_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE;

-- Add read_at column if not exists (for existing databases)
ALTER TABLE chat_messages ADD COLUMN read_at TIMESTAMP NULL AFTER is_read;

-- Conversations table (one conversation between users)
CREATE TABLE IF NOT EXISTS conversations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type ENUM('user_to_admin', 'user_to_user', 'group') NOT NULL DEFAULT 'user_to_admin',
    created_by INT NOT NULL,
    last_message TEXT,
    last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Conversation participants
CREATE TABLE IF NOT EXISTS conversation_participants (
    id INT PRIMARY KEY AUTO_INCREMENT,
    conversation_id INT NOT NULL,
    user_id INT NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    unread_count INT DEFAULT 0,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_conversation (conversation_id, user_id)
);

-- Chat messages
CREATE TABLE IF NOT EXISTS chat_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    message TEXT NOT NULL,
    message_type ENUM('text', 'image', 'file', 'system') DEFAULT 'text',
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

-- User notifications
CREATE TABLE IF NOT EXISTS notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type ENUM('message', 'donation', 'comment', 'like', 'system', 'chat') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    link VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert default admin conversation (use admin user as creator)
INSERT INTO conversations (type, created_by) 
SELECT 'user_to_admin', id FROM users WHERE role = 'admin' LIMIT 1;

-- Get admin conversation ID and add system participants
SET @admin_convo_id = LAST_INSERT_ID();

-- Find admin user
SET @admin_user_id = (SELECT id FROM users WHERE role = 'admin' LIMIT 1);

-- Add admin to the conversation
INSERT INTO conversation_participants (conversation_id, user_id, is_admin) 
VALUES (@admin_convo_id, @admin_user_id, TRUE)
ON DUPLICATE KEY UPDATE is_admin = TRUE;

SELECT 'Chat tables created successfully!' as status;
