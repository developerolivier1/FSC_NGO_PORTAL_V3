const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../config/database');
const EmailService = require('./emailService');

const AuthService = {
    async getSecuritySettings() {
        try {
            const [rows] = await pool.query('SELECT setting_key, setting_value FROM admin_settings');
            const settings = {};
            rows.forEach(row => {
                let value = row.setting_value;
                if (value === 'true') value = true;
                else if (value === 'false') value = false;
                else if (!isNaN(value) && row.setting_key !== 'password_min_length') value = parseInt(value);
                settings[row.setting_key] = value;
            });
            return settings;
        } catch (error) {
            console.error('Error getting security settings:', error.message);
            return {
                password_min_length: 8,
                password_require_uppercase: true,
                password_require_lowercase: true,
                password_require_numbers: true,
                password_require_special: true
            };
        }
    },

    async handleFailedLogin(email, ipAddress) {
        const settings = await this.getSecuritySettings();
        const maxAttempts = settings.max_login_attempts || 5;
        const lockoutMinutes = settings.lockout_duration_minutes || 30;

        const [existing] = await pool.query(
            'SELECT * FROM failed_login_attempts WHERE email = ?',
            [email]
        );

        if (existing.length === 0) {
            await pool.query(
                'INSERT INTO failed_login_attempts (email, ip_address, attempts) VALUES (?, ?, 1)',
                [email, ipAddress]
            );
        } else {
            const attempts = existing[0].attempts + 1;
            let lockedUntil = null;
            
            if (attempts >= maxAttempts) {
                lockedUntil = new Date(Date.now() + lockoutMinutes * 60 * 1000);
                await pool.query(
                    'UPDATE users SET locked_until = ? WHERE email = ?',
                    [lockedUntil, email]
                );
            }

            await pool.query(
                'UPDATE failed_login_attempts SET attempts = ?, locked_until = ?, updated_at = NOW() WHERE email = ?',
                [attempts, lockedUntil, email]
            );

            if (attempts >= maxAttempts) {
                return { locked: true, remainingMinutes: lockoutMinutes };
            }
        }

        return { locked: false, remainingAttempts: maxAttempts - existing[0].attempts };
    },

    async resetFailedLogin(email) {
        await pool.query('DELETE FROM failed_login_attempts WHERE email = ?', [email]);
    },

    async isAccountLocked(email) {
        const [rows] = await pool.query(
            'SELECT locked_until FROM users WHERE email = ? AND locked_until > NOW()',
            [email]
        );
        return rows.length > 0;
    },

    async isAccountLockedByEmail(email) {
        const [rows] = await pool.query(
            'SELECT locked_until FROM failed_login_attempts WHERE email = ? AND locked_until > NOW()',
            [email]
        );
        return rows.length > 0;
    },

    async logLoginActivity(userId, email, ipAddress, userAgent, success, failureReason = null) {
        await pool.query(
            'INSERT INTO login_activity (user_id, email, ip_address, user_agent, success, failure_reason) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, email, ipAddress, userAgent, success, failureReason]
        );
    },

    async logRateLimit(ipAddress, endpoint, method) {
        const now = new Date();
        const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), Math.floor(now.getMinutes() / 15) * 15);
        
        const [existing] = await pool.query(
            'SELECT * FROM rate_limit_logs WHERE ip_address = ? AND endpoint = ? AND window_start = ?',
            [ipAddress, endpoint, windowStart]
        );

        if (existing.length === 0) {
            await pool.query(
                'INSERT INTO rate_limit_logs (ip_address, endpoint, method, request_count, window_start) VALUES (?, ?, ?, 1, ?)',
                [ipAddress, endpoint, method, windowStart]
            );
        } else {
            await pool.query(
                'UPDATE rate_limit_logs SET request_count = request_count + 1 WHERE ip_address = ? AND endpoint = ?',
                [ipAddress, endpoint]
            );
        }
    },

    async generateVerificationToken(userId, type = 'email_verification') {
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await pool.query(
            'INSERT INTO verification_tokens (user_id, token, token_type, expires_at) VALUES (?, ?, ?, ?)',
            [userId, token, type, expiresAt]
        );

        return token;
    },

    async verifyToken(token, type = 'email_verification') {
        const [rows] = await pool.query(
            'SELECT * FROM verification_tokens WHERE token = ? AND token_type = ? AND is_used = FALSE AND expires_at > NOW()',
            [token, type]
        );
        return rows[0] || null;
    },

    async useToken(token) {
        await pool.query(
            'UPDATE verification_tokens SET is_used = TRUE WHERE token = ?',
            [token]
        );
    },

    async sendVerificationEmail(userId, email, name) {
        const token = await this.generateVerificationToken(userId, 'email_verification');
        const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
        
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@fscngo.org',
            to: email,
            subject: 'Verify Your Email - FSC NGO Portal',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background-color: #2ecc71; padding: 20px; text-align: center;">
                        <h1 style="color: white; margin: 0;">FSC NGO Portal</h1>
                    </div>
                    <div style="padding: 30px; background-color: #f9f9f9;">
                        <h2>Verify Your Email Address</h2>
                        <p>Hello ${name},</p>
                        <p>Thank you for registering with FSC NGO Portal. Please verify your email address to activate your account.</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${verifyUrl}" style="background-color: #2ecc71; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
                        </div>
                        <p>Or copy this link: <a href="${verifyUrl}">${verifyUrl}</p>
                        <p><strong>This link expires in 24 hours.</strong></p>
                        <p>If you didn't create this account, please ignore this email.</p>
                        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                        <p style="color: #666; font-size: 12px;">FSC NGO Portal - Empowering Communities</p>
                    </div>
                </div>
            `
        };

        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE || 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });

        try {
            await transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Verification email error:', error);
            return false;
        }
    },

    async generate2FASecret(userId) {
        const secret = crypto.randomBytes(20).toString('base64');
        
        await pool.query(
            'UPDATE users SET twofactor_secret = ? WHERE id = ?',
            [secret, userId]
        );

        return secret;
    },

    async verify2FAToken(secret, token) {
        const crypto = require('crypto');
        const speakeasy = require('speakeasy');
        
        const verified = speakeasy.totp({
            secret: secret,
            encoding: 'base32',
            token: token,
            window: 1
        });

        return verified === token || verified === (parseInt(token) + 1).toString() || verified === (parseInt(token) - 1).toString();
    },

    async savePasswordHistory(userId, password) {
        const settings = await this.getSecuritySettings();
        const historyCount = settings.password_history_count || 5;

        await pool.query(
            'INSERT INTO password_history (user_id, password) VALUES (?, ?)',
            [userId, password]
        );

        await pool.query(
            `DELETE FROM password_history WHERE user_id = ? AND id NOT IN (
                SELECT id FROM password_history WHERE user_id = ? ORDER BY created_at DESC LIMIT ?
            )`,
            [userId, userId, historyCount]
        );
    },

    async isPasswordInHistory(userId, password) {
        const [rows] = await pool.query(
            'SELECT password FROM password_history WHERE user_id = ?',
            [userId]
        );

        for (const row of rows) {
            if (await bcrypt.compare(password, row.password)) {
                return true;
            }
        }
        return false;
    },

    async createRememberMeToken(userId, ipAddress, userAgent) {
        const token = crypto.randomBytes(32).toString('hex');
        const settings = await this.getSecuritySettings();
        const expiresDays = settings.remember_me_days || 30;
        const expiresAt = new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000);

        await pool.query(
            'INSERT INTO remember_me_tokens (user_id, token, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?)',
            [userId, token, ipAddress, userAgent, expiresAt]
        );

        return { token, expiresAt };
    },

    async verifyRememberMeToken(token) {
        const [rows] = await pool.query(
            'SELECT * FROM remember_me_tokens WHERE token = ? AND expires_at > NOW()',
            [token]
        );
        return rows[0] || null;
    },

    async deleteRememberMeToken(token) {
        await pool.query('DELETE FROM remember_me_tokens WHERE token = ?', [token]);
    },

    async createSession(userId, ipAddress, userAgent) {
        const token = crypto.randomBytes(32).toString('hex');
        const settings = await this.getSecuritySettings();
        const expiresDays = settings.session_expiry_days || 7;
        const expiresAt = new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000);

        await pool.query(
            'INSERT INTO user_sessions (user_id, session_token, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?)',
            [userId, token, ipAddress, userAgent, expiresAt]
        );

        return { token, expiresAt };
    },

    async validatePassword(password) {
        const settings = await this.getSecuritySettings();
        const errors = [];
        
        if (password.length < (settings.password_min_length || 8)) {
            errors.push(`Password must be at least ${settings.password_min_length || 8} characters`);
        }
        if (settings.password_require_uppercase && !/[A-Z]/.test(password)) {
            errors.push('Password must contain at least one uppercase letter');
        }
        if (settings.password_require_lowercase && !/[a-z]/.test(password)) {
            errors.push('Password must contain at least one lowercase letter');
        }
        if (settings.password_require_numbers && !/[0-9]/.test(password)) {
            errors.push('Password must contain at least one number');
        }
        if (settings.password_require_special && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            errors.push('Password must contain at least one special character');
        }

        return { isValid: errors.length === 0, errors };
    },

    generateJWT: (user, extended = false) => {
        const settings = AuthService.getSecuritySettings();
        const expiresIn = extended ? '30d' : '7d';
        
        return jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                role: user.role 
            }, 
            process.env.JWT_SECRET, 
            { expiresIn }
        );
    }
};

module.exports = AuthService;