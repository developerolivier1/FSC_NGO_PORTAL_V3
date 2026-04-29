const pool = require('../config/database');

const ChatController = {
    async getConversations(req, res) {
        try {
            const userId = req.user.id;
            const isAdmin = req.user.role === 'admin';

            let query;
            if (isAdmin) {
                query = `
                    SELECT c.*, 
                        u.name as participant_name,
                        u.email as participant_email,
                        cp.unread_count,
                        (SELECT message FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
                        (SELECT created_at FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_at
                    FROM conversations c
                    JOIN conversation_participants cp ON c.id = cp.conversation_id
                    LEFT JOIN users u ON u.id = (SELECT user_id FROM conversation_participants WHERE conversation_id = c.id AND user_id != ? LIMIT 1)
                    WHERE cp.user_id = ?
                    ORDER BY last_message_at DESC
                `;
            } else {
                query = `
                    SELECT c.*, 
                        COALESCE(u.name, 'Admin') as participant_name,
                        COALESCE(u.email, 'system') as participant_email,
                        cp.unread_count,
                        (SELECT message FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
                        (SELECT created_at FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_at
                    FROM conversations c
                    JOIN conversation_participants cp ON c.id = cp.conversation_id
                    LEFT JOIN users u ON u.id = (SELECT user_id FROM conversation_participants WHERE conversation_id = c.id AND user_id != ? LIMIT 1)
                    WHERE cp.user_id = ?
                    ORDER BY last_message_at DESC
                `;
            }

            const [conversations] = await pool.query(query, [userId, userId]);

            res.json({
                success: true,
                data: conversations
            });
        } catch (error) {
            console.error('Get conversations error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch conversations' });
        }
    },

    async getOrCreateAdminConversation(req, res) {
        try {
            const userId = req.user.id;

            // Check if user already has an admin conversation
            const [existing] = await pool.query(`
                SELECT cp.conversation_id 
                FROM conversation_participants cp
                JOIN conversations c ON cp.conversation_id = c.id
                WHERE cp.user_id = ? AND c.type = 'user_to_admin'
            `, [userId]);

            if (existing.length > 0) {
                return res.json({
                    success: true,
                    data: { conversationId: existing[0].conversation_id }
                });
            }

            // Create new conversation
            const [result] = await pool.query(
                'INSERT INTO conversations (type, created_by) VALUES (?, ?)',
                ['user_to_admin', userId]
            );
            const conversationId = result.insertId;

            // Add admin
            const [admin] = await pool.query('SELECT id FROM users WHERE role = "admin" LIMIT 1');
            if (admin.length > 0) {
                await pool.query(
                    'INSERT INTO conversation_participants (conversation_id, user_id, is_admin) VALUES (?, ?, TRUE)',
                    [conversationId, admin[0].id]
                );
            }

            // Add current user
            await pool.query(
                'INSERT INTO conversation_participants (conversation_id, user_id, is_admin) VALUES (?, ?, FALSE)',
                [conversationId, userId]
            );

            res.status(201).json({
                success: true,
                data: { conversationId }
            });
        } catch (error) {
            console.error('Create admin conversation error:', error);
            res.status(500).json({ success: false, message: 'Failed to create conversation' });
        }
    },

    async getOrCreateUserConversation(req, res) {
        try {
            const userId = req.user.id;
            let { otherUserId } = req.params;
            
            console.log('=== getOrCreateUserConversation ===');
            console.log('userId:', userId, 'typeof:', typeof userId);
            console.log('otherUserId:', otherUserId, 'typeof:', typeof otherUserId);
            
            // Ensure otherUserId is a number
            otherUserId = parseInt(otherUserId);
            console.log('parsed otherUserId:', otherUserId, 'isNaN:', isNaN(otherUserId));
            
            if (isNaN(otherUserId)) {
                return res.status(400).json({ success: false, message: 'Invalid user ID' });
            }
            
            const isAdmin = req.user.role === 'admin';
            console.log('isAdmin:', isAdmin);
            const conversationType = isAdmin ? 'user_to_admin' : 'user_to_user';
            console.log('conversationType:', conversationType);

            // Check if conversation exists
            const [existing] = await pool.query(`
                SELECT DISTINCT c.id
                FROM conversations c
                JOIN conversation_participants cp1 ON c.id = cp1.conversation_id
                JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
                WHERE cp1.user_id = ? AND cp2.user_id = ? AND c.type = ?
            `, [userId, otherUserId, conversationType]);

            console.log('Existing conversation:', existing);

            if (existing.length > 0) {
                return res.json({
                    success: true,
                    data: { conversationId: existing[0].id }
                });
            }

            // Create new conversation
            console.log('Creating new conversation...');
            const [result] = await pool.query(
                'INSERT INTO conversations (type, created_by) VALUES (?, ?)',
                [conversationType, userId]
            );
            const conversationId = result.insertId;
            console.log('Created conversation ID:', conversationId);

            // Add current user
            console.log('Adding user', userId, 'to conversation');
            await pool.query(
                'INSERT INTO conversation_participants (conversation_id, user_id, is_admin) VALUES (?, ?, ?)',
                [conversationId, userId, isAdmin ? 1 : 0]
            );

            // Add other user
            console.log('Adding user', otherUserId, 'to conversation');
            await pool.query(
                'INSERT INTO conversation_participants (conversation_id, user_id, is_admin) VALUES (?, ?, ?)',
                [conversationId, otherUserId, isAdmin ? 1 : 0]
            );

            console.log('=== Conversation created successfully ===');
            res.status(201).json({
                success: true,
                data: { conversationId }
            });
        } catch (error) {
            console.error('=== Create user conversation ERROR ===');
            console.error('Error:', error.message);
            console.error('Stack:', error.stack);
            res.status(500).json({ success: false, message: 'Failed to create conversation: ' + error.message });
        }
    },

    async getMessages(req, res) {
        try {
            const { conversationId } = req.params;
            const userId = req.user.id;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 50;
            const offset = (page - 1) * limit;

            // Verify user is participant
            const [participant] = await pool.query(
                'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
                [conversationId, userId]
            );

            if (participant.length === 0) {
                return res.status(403).json({ success: false, message: 'Access denied' });
            }

            // Get messages
            const [messages] = await pool.query(`
                SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
                FROM chat_messages m
                JOIN users u ON m.sender_id = u.id
                WHERE m.conversation_id = ?
                ORDER BY m.created_at DESC
                LIMIT ? OFFSET ?
            `, [conversationId, limit, offset]);

            // Mark as read
            await pool.query(`
                UPDATE chat_messages 
                SET is_read = TRUE, read_at = NOW() 
                WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE
            `, [conversationId, userId]);

            // Reset unread count
            await pool.query(
                'UPDATE conversation_participants SET unread_count = 0 WHERE conversation_id = ? AND user_id = ?',
                [conversationId, userId]
            );

            res.json({
                success: true,
                data: messages.reverse()
            });
        } catch (error) {
            console.error('Get messages error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch messages' });
        }
    },

    async sendMessage(req, res) {
        try {
            const { conversationId } = req.params;
            const { message, messageType = 'text' } = req.body;
            const senderId = req.user.id;

            if (!message || message.trim() === '') {
                return res.status(400).json({ success: false, message: 'Message is required' });
            }

            // Verify user is participant
            const [participant] = await pool.query(
                'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
                [conversationId, senderId]
            );

            if (participant.length === 0) {
                return res.status(403).json({ success: false, message: 'Access denied' });
            }

            // Insert message
            const [result] = await pool.query(
                'INSERT INTO chat_messages (conversation_id, sender_id, message, message_type) VALUES (?, ?, ?, ?)',
                [conversationId, senderId, message, messageType]
            );

            // Update conversation
            await pool.query(
                'UPDATE conversations SET last_message = ?, last_message_at = NOW() WHERE id = ?',
                [message.substring(0, 100), conversationId]
            );

            // Get message with sender info
            const [newMessage] = await pool.query(`
                SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
                FROM chat_messages m
                JOIN users u ON m.sender_id = u.id
                WHERE m.id = ?
            `, [result.insertId]);

            // Update unread count for other participants
            await pool.query(`
                UPDATE conversation_participants 
                SET unread_count = unread_count + 1 
                WHERE conversation_id = ? AND user_id != ?
            `, [conversationId, senderId]);

            // Get conversation type
            const [conversation] = await pool.query(
                'SELECT type FROM conversations WHERE id = ?',
                [conversationId]
            );

            res.status(201).json({
                success: true,
                data: newMessage[0],
                conversationType: conversation[0]?.type
            });
        } catch (error) {
            console.error('Send message error:', error);
            res.status(500).json({ success: false, message: 'Failed to send message' });
        }
    },

    async markAsRead(req, res) {
        try {
            const { conversationId } = req.params;
            const userId = req.user.id;

            await pool.query(`
                UPDATE chat_messages 
                SET is_read = TRUE, read_at = NOW() 
                WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE
            `, [conversationId, userId]);

            await pool.query(
                'UPDATE conversation_participants SET unread_count = 0 WHERE conversation_id = ? AND user_id = ?',
                [conversationId, userId]
            );

            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to mark as read' });
        }
    },

    async getUsers(req, res) {
        try {
            const [users] = await pool.query(`
                SELECT id, name, email, avatar, role
                FROM users 
                WHERE is_active = TRUE AND role != 'admin'
                ORDER BY name ASC
            `);

            res.json({ success: true, data: users });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch users' });
        }
    },

    async getUnreadCount(req, res) {
        try {
            const userId = req.user.id;

            const [result] = await pool.query(`
                SELECT COALESCE(SUM(unread_count), 0) as unread
                FROM conversation_participants
                WHERE user_id = ?
            `, [userId]);

            res.json({
                success: true,
                data: { unread: result[0].unread }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch unread count' });
        }
    }
};

module.exports = ChatController;
