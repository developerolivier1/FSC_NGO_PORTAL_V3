const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const DonationController = require('../controllers/donationController');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/payment-methods', DonationController.getPaymentMethods);
router.get('/my-donations', auth, DonationController.getUserDonations);
router.get('/stats', DonationController.getStats);
router.get('/:id/receipt', auth, DonationController.getReceipt);
router.get('/status/:transaction_id', DonationController.checkPaymentStatus);
router.get('/', auth, DonationController.getAll);

// Stripe payment intent (for international payments)
router.post('/create-intent', [
    body('amount').isFloat({ min: 5 }).withMessage('Minimum donation is $5'),
    body('currency').optional().isLength({ min: 3, max: 3 })
], validate, DonationController.createPaymentIntent);

// Mobile Money donations (MTN/Airtel) - Rwanda
router.post('/mobile-money', [
    body('amount').isFloat({ min: 100 }).withMessage('Minimum donation is 100 FRW'),
    body('payment_method').isIn(['mtn', 'airtel']).withMessage('Payment method must be MTN or Airtel'),
    body('phone_number').notEmpty().withMessage('Phone number is required'),
    body('donor_email').optional().isEmail()
], validate, DonationController.createMobileMoneyDonation);

// Payment callback webhook
router.post('/callback/:provider', DonationController.handlePaymentCallback);

// Regular donation creation (Stripe/PayPal completed)
router.post('/', [
    body('amount').isFloat({ min: 1 }).withMessage('Minimum donation is $1'),
    body('donor_email').optional().isEmail()
], validate, DonationController.create);

module.exports = router;