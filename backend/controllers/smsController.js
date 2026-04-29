const SMSService = require('../services/smsService');
const pool = require('../config/database');

const SMSController = {
    async sendSMS(req, res) {
        try {
            const { to, message, subject } = req.body;

            if (!to || !message) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Phone number and message are required' 
                });
            }

            const result = await SMSService.sendSMS(to, message);

            await pool.query(
                'INSERT INTO sms_logs (to_number, message, subject, status, provider) VALUES (?, ?, ?, ?, ?)',
                [to, message, subject || null, 'sent', result.provider || 'unknown']
            );

            res.json({
                success: true,
                message: 'SMS sent successfully',
                data: result
            });
        } catch (error) {
            console.error('SMS controller error:', error);
            
            await pool.query(
                'INSERT INTO sms_logs (to_number, message, status, error_message) VALUES (?, ?, ?, ?)',
                [req.body.to || '', req.body.message || '', 'failed', error.message]
            ).catch(() => {});

            res.status(500).json({ 
                success: false, 
                message: 'Failed to send SMS',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    },

    async getSettings(req, res) {
        try {
            const [settings] = await pool.query(
                'SELECT setting_value FROM site_settings WHERE setting_key IN ("admin_phone", "sms_enabled", "twilio_account_sid")'
            );

            const settingsObj = {};
            settings.forEach(s => {
                if (s.setting_key === 'admin_phone') {
                    settingsObj.adminPhone = s.setting_value;
                } else if (s.setting_key === 'sms_enabled') {
                    settingsObj.smsEnabled = s.setting_value === 'true';
                }
            });

            res.json({
                success: true,
                data: {
                    smsEnabled: settingsObj.smsEnabled !== false,
                    hasAdminPhone: !!settingsObj.adminPhone
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch SMS settings' });
        }
    },

    async getLogs(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 50;
            const offset = (page - 1) * limit;

            const [rows] = await pool.query(
                'SELECT * FROM sms_logs ORDER BY created_at DESC LIMIT ? OFFSET ?',
                [limit, offset]
            );

            const [total] = await pool.query('SELECT COUNT(*) as count FROM sms_logs');

            res.json({
                success: true,
                data: rows,
                pagination: {
                    page,
                    limit,
                    total: total[0].count,
                    pages: Math.ceil(total[0].count / limit)
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch SMS logs' });
        }
    }
};

module.exports = SMSController;
