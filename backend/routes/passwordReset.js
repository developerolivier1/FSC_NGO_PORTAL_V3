const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const PasswordResetController = require('../controllers/passwordResetController');
const validate = require('../middleware/validate');

router.post('/request', [
    body('email').isEmail().withMessage('Valid email is required')
], validate, PasswordResetController.requestReset);

router.post('/reset', [
    body('token').notEmpty().withMessage('Token is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], validate, PasswordResetController.resetPassword);

module.exports = router;
