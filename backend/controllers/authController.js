const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../config/database');
const UserModel = require('../models/User');
const AuthService = require('../services/authService');
const EmailService = require('../services/emailService');
const SecurityMiddleware = require('../middleware/security');

const AuthController = {
    async register(req, res) {
        try {
            const { name, email, password, phone, address } = req.body;
            
            console.log('Register attempt:', { name, email, phone, address });

            const existingUser = await UserModel.findByEmail(email);
            if (existingUser) {
                console.log('User already exists:', email);
                return res.status(400).json({ success: false, message: 'Email already registered' });
            }

            const passwordValidation = await AuthService.validatePassword(password);
            console.log('Password validation:', passwordValidation);
            if (!passwordValidation.isValid) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Password does not meet requirements',
                    errors: passwordValidation.errors 
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const userId = await UserModel.create({
                name,
                email,
                password: hashedPassword,
                role: 'user',
                phone,
                address
            });

            await AuthService.sendVerificationEmail(userId, email, name).catch(err => {
                console.log('Verification email error:', err.message);
            });

            const settings = await AuthService.getSecuritySettings();
            
            // Only auto-verify if email verification is explicitly disabled in settings
            if (!settings.enable_email_verification) {
                await pool.query('UPDATE users SET is_verified = TRUE WHERE id = ?', [userId]);
                const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
                    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
                });

                return res.status(201).json({
                    success: true,
                    message: 'Registration successful',
                    data: {
                        user: { id: userId, name, email, role: 'user', is_verified: true },
                        token
                    }
                });
            }

            return res.status(201).json({
                success: true,
                message: 'Registration successful. Please check your email to verify your account.',
                data: {
                    requires_verification: true
                }
            });
        } catch (error) {
            console.error('Register error:', error);
            res.status(500).json({ success: false, message: 'Registration failed' });
        }
    },

    async login(req, res) {
        try {
            const { email, password, rememberMe, twoFactorCode } = req.body;
            const ipAddress = req.ip || req.connection.remoteAddress;
            const userAgent = req.get('user-agent');

            const user = await UserModel.findByEmail(email);
            if (!user) {
                await AuthService.logLoginActivity(null, email, ipAddress, userAgent, false, 'User not found');
                return res.status(401).json({ success: false, message: 'Invalid credentials' });
            }

            const lockedInfo = await AuthService.isAccountLockedByEmail(email);
            if (lockedInfo) {
                await AuthService.logLoginActivity(user.id, email, ipAddress, userAgent, false, 'Account locked');
                return res.status(423).json({ 
                    success: false, 
                    message: 'Account is temporarily locked due to too many failed attempts. Try again later.' 
                });
            }

            if (!user.is_active) {
                await AuthService.logLoginActivity(user.id, email, ipAddress, userAgent, false, 'Account deactivated');
                return res.status(401).json({ success: false, message: 'Account is deactivated' });
            }

            if (!user.is_verified) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Please verify your email before logging in',
                    requires_verification: true
                });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                const failInfo = await AuthService.handleFailedLogin(email, ipAddress);
                await AuthService.logLoginActivity(user.id, email, ipAddress, userAgent, false, 'Wrong password');
                
                if (failInfo.locked) {
                    return res.status(423).json({ 
                        success: false, 
                        message: `Too many failed attempts. Account locked for ${failInfo.remainingMinutes} minutes.` 
                    });
                }
                
                return res.status(401).json({ 
                    success: false, 
                    message: 'Invalid credentials',
                    remaining_attempts: failInfo.remainingAttempts
                });
            }

            if (user.twofactor_enabled && user.twofactor_secret) {
                if (!twoFactorCode) {
                    return res.status(200).json({
                        success: true,
                        requires_2fa: true,
                        message: 'Please enter your 2FA code'
                    });
                }

                const twoFactorValid = await AuthService.verify2FAToken(user.twofactor_secret, twoFactorCode);
                if (!twoFactorValid) {
                    await AuthService.handleFailedLogin(email, ipAddress);
                    await AuthService.logLoginActivity(user.id, email, ipAddress, userAgent, false, 'Invalid 2FA code');
                    return res.status(401).json({ success: false, message: 'Invalid 2FA code' });
                }
            }

            await AuthService.resetFailedLogin(email);
            await pool.query('UPDATE users SET login_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = ?', [user.id]);

            let tokenExpiry = '7d';
            let sessionData = null;

            if (rememberMe) {
                sessionData = await AuthService.createRememberMeToken(user.id, ipAddress, userAgent);
                tokenExpiry = '30d';
            }

            const session = await AuthService.createSession(user.id, ipAddress, userAgent);
            token = jwt.sign({ 
                id: user.id, 
                email: user.email, 
                role: user.role,
                session_id: session.token
            }, process.env.JWT_SECRET, {
                expiresIn: tokenExpiry
            });

            await AuthService.logLoginActivity(user.id, email, ipAddress, userAgent, true);

            const userData = {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                twofactor_enabled: !!user.twofactor_enabled,
                is_verified: !!user.is_verified
            };

            res.json({
                success: true,
                message: 'Login successful',
                data: {
                    user: userData,
                    token,
                    remember_me_token: sessionData?.token || null
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ success: false, message: 'Login failed' });
        }
    },

    async verifyEmail(req, res) {
        try {
            const { token } = req.body;

            const verification = await AuthService.verifyToken(token, 'email_verification');
            if (!verification) {
                return res.status(400).json({ success: false, message: 'Invalid or expired verification token' });
            }

            await pool.query('UPDATE users SET is_verified = TRUE WHERE id = ?', [verification.user_id]);
            await AuthService.useToken(token);

            const user = await UserModel.findById(verification.user_id);
            await EmailService.sendWelcomeEmail(user.email, user.name);

            res.json({ success: true, message: 'Email verified successfully' });
        } catch (error) {
            console.error('Verify email error:', error);
            res.status(500).json({ success: false, message: 'Verification failed' });
        }
    },

    async resendVerification(req, res) {
        try {
            const { email } = req.body;

            const user = await UserModel.findByEmail(email);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            if (user.is_verified) {
                return res.status(400).json({ success: false, message: 'Email already verified' });
            }

            await AuthService.sendVerificationEmail(user.id, user.email, user.name);

            res.json({ success: true, message: 'Verification email sent' });
        } catch (error) {
            console.error('Resend verification error:', error);
            res.status(500).json({ success: false, message: 'Failed to send verification email' });
        }
    },

    async setup2FA(req, res) {
        try {
            const userId = req.user.id;
            const user = await UserModel.findById(userId);

            if (user.twofactor_enabled) {
                return res.status(400).json({ success: false, message: '2FA is already enabled' });
            }

            const secret = await AuthService.generate2FASecret(userId);
            
            const otpauth = `otpauth://totp/FSC%20NGO%20Portal:${user.email}?secret=${secret}&issuer=FSC%20NGO%20Portal`;

            const QRCode = require('qrcode');
            const qrCodeUrl = await QRCode.toDataURL(otpauth);

            res.json({
                success: true,
                data: {
                    secret,
                    qrCodeUrl,
                    message: 'Scan the QR code with your authenticator app'
                }
            });
        } catch (error) {
            console.error('Setup 2FA error:', error);
            res.status(500).json({ success: false, message: 'Failed to setup 2FA' });
        }
    },

    async enable2FA(req, res) {
        try {
            const { code } = req.body;
            const userId = req.user.id;

            const user = await UserModel.findById(userId);
            if (user.twofactor_enabled) {
                return res.status(400).json({ success: false, message: '2FA is already enabled' });
            }

            const isValid = await AuthService.verify2FAToken(user.twofactor_secret, code);
            if (!isValid) {
                return res.status(400).json({ success: false, message: 'Invalid verification code' });
            }

            await pool.query('UPDATE users SET twofactor_enabled = TRUE WHERE id = ?', [userId]);

            res.json({ success: true, message: '2FA enabled successfully' });
        } catch (error) {
            console.error('Enable 2FA error:', error);
            res.status(500).json({ success: false, message: 'Failed to enable 2FA' });
        }
    },

    async disable2FA(req, res) {
        try {
            const { password } = req.body;
            const userId = req.user.id;

            const user = await UserModel.findById(userId);
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(400).json({ success: false, message: 'Invalid password' });
            }

            await pool.query('UPDATE users SET twofactor_enabled = FALSE, twofactor_secret = NULL WHERE id = ?', [userId]);

            res.json({ success: true, message: '2FA disabled successfully' });
        } catch (error) {
            console.error('Disable 2FA error:', error);
            res.status(500).json({ success: false, message: 'Failed to disable 2FA' });
        }
    },

    async checkPasswordStrength(req, res) {
        try {
            const { password } = req.body;
            const validation = await AuthService.validatePassword(password);

            res.json({
                success: true,
                data: validation
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    },

    async refreshToken(req, res) {
        try {
            const user = req.user;
            const newToken = jwt.sign({ 
                id: user.id, 
                email: user.email, 
                role: user.role 
            }, process.env.JWT_SECRET, {
                expiresIn: '7d'
            });

            res.json({
                success: true,
                data: { token: newToken }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Token refresh failed' });
        }
    },

    async verifyRememberMe(req, res) {
        try {
            const { token } = req.body;
            
            const session = await AuthService.verifyRememberMeToken(token);
            if (!session) {
                return res.status(401).json({ success: false, message: 'Invalid or expired remember me token' });
            }

            const user = await UserModel.findById(session.user_id);
            if (!user || !user.is_active) {
                return res.status(401).json({ success: false, message: 'Account unavailable' });
            }

            const newToken = jwt.sign({ 
                id: user.id, 
                email: user.email, 
                role: user.role 
            }, process.env.JWT_SECRET, {
                expiresIn: '30d'
            });

            res.json({
                success: true,
                data: {
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        avatar: user.avatar
                    },
                    token: newToken
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Remember me verification failed' });
        }
    },

    async getMe(req, res) {
        try {
            const user = await UserModel.findById(req.user.id);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            delete user.password;
            res.json({ success: true, data: user });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    },

    async updateProfile(req, res) {
        try {
            const { name, phone, address, bio } = req.body;
            
            await UserModel.update(req.user.id, { name, phone, address, bio });
            
            const user = await UserModel.findById(req.user.id);
            delete user.password;
            
            res.json({ success: true, message: 'Profile updated', data: user });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Update failed' });
        }
    },

    async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;
            
            const user = await UserModel.findById(req.user.id);
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            
            if (!isMatch) {
                return res.status(400).json({ success: false, message: 'Current password is incorrect' });
            }
            
            const passwordValidation = await AuthService.validatePassword(newPassword);
            if (!passwordValidation.isValid) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'New password does not meet requirements',
                    errors: passwordValidation.errors 
                });
            }

            const inHistory = await AuthService.isPasswordInHistory(req.user.id, newPassword);
            if (inHistory) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Cannot use a password you have used before' 
                });
            }
            
            await AuthService.savePasswordHistory(req.user.id, user.password);
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            await UserModel.update(req.user.id, { password: hashedPassword });
            
            await pool.query('DELETE FROM user_sessions WHERE user_id = ?', [req.user.id]);
            await pool.query('DELETE FROM remember_me_tokens WHERE user_id = ?', [req.user.id]);

            res.json({ success: true, message: 'Password changed successfully. Please login again.' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Password change failed' });
        }
    },

    async logout(req, res) {
        try {
            const { allDevices } = req.body;
            
            if (allDevices) {
                await pool.query('DELETE FROM user_sessions WHERE user_id = ?', [req.user.id]);
                await pool.query('DELETE FROM remember_me_tokens WHERE user_id = ?', [req.user.id]);
            } else {
                const sessionToken = req.user.session_id;
                if (sessionToken) {
                    await pool.query('DELETE FROM user_sessions WHERE session_token = ?', [sessionToken]);
                }
            }

            res.json({ success: true, message: 'Logged out successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Logout failed' });
        }
    }
};

module.exports = AuthController;