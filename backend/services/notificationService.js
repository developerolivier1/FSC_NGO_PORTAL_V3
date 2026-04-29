const pool = require('../config/database');
const EmailService = require('./emailService');
const SMSService = require('./smsService');

const NotificationService = {
    async createNotification(userId, type, title, message, data = null) {
        await pool.query(
            `INSERT INTO notifications (user_id, type, title, message, data, is_read)
             VALUES (?, ?, ?, ?, ?, FALSE)`,
            [userId, type, title, message, data ? JSON.stringify(data) : null]
        );
        
        return true;
    },

    async getNotifications(userId, page = 1, limit = 20) {
        const offset = (page - 1) * limit;
        
        const [notifications] = await pool.query(
            `SELECT * FROM notifications 
             WHERE user_id = ?
             ORDER BY created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );
        
        const [total] = await pool.query(
            'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
            [userId]
        );
        
        return { notifications, unreadCount: total[0].count };
    },

    async markAsRead(notificationId, userId) {
        await pool.query(
            'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
            [notificationId, userId]
        );
        
        return true;
    },

    async markAllAsRead(userId) {
        await pool.query(
            'UPDATE notifications SET is_read = TRUE WHERE user_id = ?',
            [userId]
        );
        
        return true;
    },

    async deleteNotification(notificationId, userId) {
        await pool.query(
            'DELETE FROM notifications WHERE id = ? AND user_id = ?',
            [notificationId, userId]
        );
        
        return true;
    },

    async notifyDonationReceipt(donation, email) {
        const message = `Thank you for your donation of ${donation.currency}${donation.amount}! Your receipt is ready.`;
        
        await this.createNotification(
            donation.user_id,
            'donation',
            'Donation Receipt',
            message,
            { donationId: donation.id }
        );
        
        if (email) {
            await EmailService.sendDonationConfirmation(email, {
                amount: `${donation.currency}${donation.amount}`,
                transactionId: donation.transaction_id
            });
        }
        
        return true;
    },

    async notifyNewDonation(donation, adminEmail) {
        const message = `New donation of ${donation.currency}${donation.amount} received from ${donation.donor_name || 'Anonymous'}`;
        
        await this.createNotification(
            null,
            'donation_admin',
            'New Donation',
            message,
            { donationId: donation.id }
        );
        
        if (adminEmail) {
            await EmailService.sendAdminNotification(adminEmail, message);
        }
        
        return true;
    },

    async notifyEventReminder(eventId, userId, eventTitle, eventDate) {
        const message = `Reminder: ${eventTitle} is coming up on ${new Date(eventDate).toLocaleDateString()}`;
        
        await this.createNotification(
            userId,
            'event_reminder',
            'Event Reminder',
            message,
            { eventId }
        );
        
        return true;
    },

    async notifyMilestone(donation, milestoneAmount) {
        const message = `🎉 A donor just helped us reach our ${milestoneAmount} milestone!`;
        
        await this.createNotification(
            null,
            'milestone',
            'Fundraising Milestone',
            message,
            { programId: donation.program_id, amount: milestoneAmount }
        );
        
        return true;
    },

    async notifyNewComment(comment, contentType, contentId) {
        const message = `New comment on your ${contentType}: "${comment.content.substring(0, 50)}..."`;
        
        await this.createNotification(
            comment.user_id,
            'comment',
            'New Comment',
            message,
            { contentType, contentId }
        );
        
        return true;
    },

    async sendBulkEmailNotification(subject, message, userIds) {
        if (!userIds || userIds.length === 0) return;
        
        const [users] = await pool.query(
            `SELECT email, name FROM users WHERE id IN (?) AND is_active = TRUE`,
            [userIds]
        );
        
        for (const user of users) {
            await EmailService.sendNotificationEmail(user.email, user.name, subject, message);
        }
        
        return { sent: users.length };
    },

    async sendBulkSMSNotification(message, userIds) {
        if (!userIds || userIds.length === 0) return;
        
        const [users] = await pool.query(
            `SELECT phone FROM users WHERE id IN (?) AND phone IS NOT NULL`,
            [userIds]
        );
        
        for (const user of users) {
            await SMSService.sendSMS(user.phone, message);
        }
        
        return { sent: users.length };
    },

    async subscribeToNewsletter(email, name) {
        await pool.query(
            `INSERT INTO newsletter_subscribers (email, name) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE is_active = TRUE, unsubscribed_at = NULL`,
            [email, name]
        );
        
        return true;
    },

    async unsubscribeFromNewsletter(email) {
        await pool.query(
            'UPDATE newsletter_subscribers SET is_active = FALSE, unsubscribed_at = NOW() WHERE email = ?',
            [email]
        );
        
        return true;
    },

    async getNewsletterSubscribers() {
        const [subscribers] = await pool.query(
            'SELECT * FROM newsletter_subscribers WHERE is_active = TRUE'
        );
        
        return subscribers;
    }
};

module.exports = NotificationService;