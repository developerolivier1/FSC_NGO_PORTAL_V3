const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const AuthController = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const SecurityMiddleware = require('../middleware/security');

router.post('/register', [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
], validate, AuthController.register);

router.post('/login', [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
], validate, SecurityMiddleware.authLimiter, AuthController.login);

router.post('/verify-email', [
    body('token').notEmpty().withMessage('Token is required')
], validate, AuthController.verifyEmail);

router.post('/resend-verification', [
    body('email').isEmail().withMessage('Valid email is required')
], validate, SecurityMiddleware.authLimiter, AuthController.resendVerification);

router.post('/setup-2fa', auth, AuthController.setup2FA);

router.post('/enable-2fa', auth, [
    body('code').isLength({ min: 6, max: 6 }).withMessage('Valid 6-digit code is required')
], validate, AuthController.enable2FA);

router.post('/disable-2fa', auth, [
    body('password').notEmpty().withMessage('Password is required')
], validate, AuthController.disable2FA);

router.post('/check-password-strength', [
    body('password').notEmpty().withMessage('Password is required')
], (req, res) => AuthController.checkPasswordStrength(req, res));

router.post('/remember-me', [
    body('token').notEmpty().withMessage('Token is required')
], validate, SecurityMiddleware.authLimiter, AuthController.verifyRememberMe);

router.post('/refresh-token', auth, AuthController.refreshToken);

router.get('/me', auth, AuthController.getMe);

router.put('/profile', auth, [
    body('name').optional().trim().notEmpty()
], validate, AuthController.updateProfile);

router.put('/change-password', auth, [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
], validate, AuthController.changePassword);

router.post('/logout', auth, AuthController.logout);

module.exports = router;