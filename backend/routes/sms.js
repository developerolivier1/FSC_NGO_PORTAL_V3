const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const SMSController = require('../controllers/smsController');
const { auth, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/send', [
    body('to').notEmpty().withMessage('Phone number is required'),
    body('message').notEmpty().withMessage('Message is required')
], validate, SMSController.sendSMS);

router.get('/settings', SMSController.getSettings);

router.get('/logs', auth, adminOnly, SMSController.getLogs);

module.exports = router;
