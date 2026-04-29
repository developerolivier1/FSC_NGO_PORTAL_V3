const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const EmailService = require('../services/emailService');

const PasswordResetController = {
    async requestReset(req, res) {
        try {
            const { email } = req.body;

            const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
            
            if (users.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'If an account exists with this email, a reset link will be sent.' 
                });
            }

            const resetToken = crypto.randomBytes(32).toString('hex');
            const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
            const expiresAt = new Date(Date.now() + 3600000);

            await pool.query(
                'INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)',
                [email, hashedToken, expiresAt]
            );

            await EmailService.sendPasswordResetEmail(email, resetToken);

            res.json({ 
                success: true, 
                message: 'If an account exists with this email, a reset link will be sent.' 
            });
        } catch (error) {
            console.error('Password reset request error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    },

    async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;

            const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

            const [resets] = await pool.query(
                'SELECT * FROM password_resets WHERE token = ? AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
                [hashedToken]
            );

            if (resets.length === 0) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid or expired reset token' 
                });
            }

            const email = resets[0].email;
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            await pool.query('UPDATE users SET password = ? WHERE email = ?', [hashedPassword, email]);
            await pool.query('DELETE FROM password_resets WHERE email = ?', [email]);

            res.json({ 
                success: true, 
                message: 'Password reset successful. You can now login with your new password.' 
            });
        } catch (error) {
            console.error('Password reset error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }
};

module.exports = PasswordResetController;
