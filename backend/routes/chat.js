const express = require('express');
const router = express.Router();
const ChatController = require('../controllers/chatController');
const { auth } = require('../middleware/auth');

router.get('/conversations', auth, ChatController.getConversations);
router.post('/admin-conversation', auth, ChatController.getOrCreateAdminConversation);
router.post('/user-conversation/:otherUserId', auth, ChatController.getOrCreateUserConversation);
router.get('/:conversationId/messages', auth, ChatController.getMessages);
router.post('/:conversationId/messages', auth, ChatController.sendMessage);
router.put('/:conversationId/read', auth, ChatController.markAsRead);
router.get('/users', auth, ChatController.getUsers);
router.get('/unread', auth, ChatController.getUnreadCount);

module.exports = router;
