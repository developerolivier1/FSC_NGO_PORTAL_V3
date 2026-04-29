const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const NotificationService = require('../services/notificationService');

router.get('/', auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        
        const result = await NotificationService.getNotifications(req.user.id, page, limit);
        
        res.json({
            success: true,
            data: result.notifications,
            unreadCount: result.unreadCount
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
    }
});

router.put('/:id/read', auth, async (req, res) => {
    try {
        await NotificationService.markAsRead(req.params.id, req.user.id);
        res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to mark as read' });
    }
});

router.put('/read-all', auth, async (req, res) => {
    try {
        await NotificationService.markAllAsRead(req.user.id);
        res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to mark as read' });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        await NotificationService.deleteNotification(req.params.id, req.user.id);
        res.json({ success: true, message: 'Notification deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete notification' });
    }
});

router.post('/subscribe', async (req, res) => {
    try {
        const { email, name } = req.body;
        
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }
        
        await NotificationService.subscribeToNewsletter(email, name);
        
        res.json({ success: true, message: 'Subscribed to newsletter' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to subscribe' });
    }
});

router.post('/unsubscribe', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }
        
        await NotificationService.unsubscribeFromNewsletter(email);
        
        res.json({ success: true, message: 'Unsubscribed from newsletter' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to unsubscribe' });
    }
});

module.exports = router;