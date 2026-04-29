const pool = require('../config/database');
const ProgramModel = require('../models/Program');
const PaymentService = require('../services/paymentService');
const ReceiptService = require('../services/receiptService');
const EmailService = require('../services/emailService');
const RwandaPaymentService = require('../services/rwandaPaymentService');
const { v4: uuidv4 } = require('uuid');

const DonationController = {
    // Create payment intent for Stripe (for international payments)
    async createPaymentIntent(req, res) {
        try {
            const { amount, currency, payment_method } = req.body;
            const user_id = req.user ? req.user.id : null;
            
            const minAmount = 5;
            if (amount < minAmount) {
                return res.status(400).json({ success: false, message: `Minimum donation amount is ${minAmount}` });
            }

            const email = req.user?.email || req.body.donor_email;
            
            if (payment_method === 'stripe' || !payment_method) {
                const stripeData = await PaymentService.createStripePaymentIntent(amount, currency || 'USD', email, {
                    userId: user_id,
                    type: 'donation'
                });
                
                return res.json({
                    success: true,
                    data: {
                        clientSecret: stripeData.clientSecret,
                        paymentIntentId: stripeData.paymentIntentId
                    }
                });
            }
            
            res.status(400).json({ success: false, message: 'Invalid payment method' });
        } catch (error) {
            console.error('Payment intent error:', error);
            res.status(500).json({ success: false, message: 'Failed to create payment intent' });
        }
    },

    // Create donation with Mobile Money (MTN/Airtel)
    async createMobileMoneyDonation(req, res) {
        try {
            const { 
                amount, program_id, donor_name, donor_email, payment_method, 
                phone_number, message, anonymous
            } = req.body;
            
            // Validate payment method
            if (!['mtn', 'airtel'].includes(payment_method)) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid payment method. Use MTN or Airtel.' 
                });
            }

            // Validate phone number
            if (!phone_number) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Phone number is required for mobile money payment.' 
                });
            }

            if (!RwandaPaymentService.validatePhoneNumber(phone_number, payment_method)) {
                const providerName = payment_method === 'mtn' ? 'MTN (078/079)' : 'Airtel (072/073)';
                return res.status(400).json({ 
                    success: false, 
                    message: `Invalid phone number. Use ${providerName} number.` 
                });
            }

            // Validate amount
            const amountValidation = RwandaPaymentService.validateAmount(amount);
            if (!amountValidation.valid) {
                return res.status(400).json({ 
                    success: false, 
                    message: amountValidation.error 
                });
            }

            const user_id = req.user ? req.user.id : null;
            const transaction_id = `TXN-${uuidv4()}`;
            const finalProgramId = program_id && program_id !== '' ? program_id : null;
            const currency = 'FRW';

            // Create pending donation record
            const [result] = await pool.query(
                `INSERT INTO donations (user_id, program_id, amount, currency, donor_name, donor_email, payment_method, transaction_id, phone_number, payment_provider, message, anonymous, payment_status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
                [user_id, finalProgramId, amount, currency, donor_name || req.user?.name, donor_email || req.user?.email, payment_method, transaction_id, phone_number, payment_method, message, anonymous || false]
            );

            const donationId = result.insertId;
            const donorDisplayName = donor_name || req.user?.name || 'Anonymous';

            // Initiate payment based on provider
            let paymentResult;
            if (payment_method === 'mtn') {
                paymentResult = await RwandaPaymentService.initiateMTNPayment(phone_number, amount, donationId, donorDisplayName);
            } else {
                paymentResult = await RwandaPaymentService.initiateAirtelPayment(phone_number, amount, donationId, donorDisplayName);
            }

            // Update donation with transaction reference
            await pool.query(
                'UPDATE donations SET payment_reference = ? WHERE id = ?',
                [paymentResult.transactionId, donationId]
            );

            res.status(201).json({
                success: true,
                message: paymentResult.message,
                data: {
                    id: donationId,
                    transaction_id,
                    amount,
                    currency: 'FRW',
                    payment_method: payment_method.toUpperCase(),
                    status: 'pending',
                    paymentStatus: paymentResult.status
                }
            });
        } catch (error) {
            console.error('Mobile money donation error:', error);
            res.status(500).json({ success: false, message: 'Failed to initiate payment' });
        }
    },

    // Check payment status (for polling from frontend)
    async checkPaymentStatus(req, res) {
        try {
            const { transaction_id } = req.params;

            const [donation] = await pool.query(
                'SELECT * FROM donations WHERE transaction_id = ?',
                [transaction_id]
            );

            if (!donation[0]) {
                return res.status(404).json({ success: false, message: 'Transaction not found' });
            }

            // Check mobile money transaction status if applicable
            if (donation[0].payment_provider === 'mtn' || donation[0].payment_provider === 'airtel') {
                const paymentStatus = await RwandaPaymentService.checkPaymentStatus(donation[0].payment_reference);
                
                return res.json({
                    success: true,
                    data: {
                        donationId: donation[0].id,
                        status: donation[0].payment_status,
                        amount: donation[0].amount,
                        currency: donation[0].currency,
                        paymentMethod: donation[0].payment_method,
                        ...paymentStatus
                    }
                });
            }

            res.json({
                success: true,
                data: {
                    donationId: donation[0].id,
                    status: donation[0].payment_status,
                    amount: donation[0].amount,
                    currency: donation[0].currency,
                    paymentMethod: donation[0].payment_method
                }
            });
        } catch (error) {
            console.error('Check payment status error:', error);
            res.status(500).json({ success: false, message: 'Failed to check payment status' });
        }
    },

    // Webhook/callback endpoint for payment provider callbacks
    async handlePaymentCallback(req, res) {
        try {
            const { transaction_id, status, external_transaction_id, message } = req.body;
            const { provider } = req.params;

            const result = await RwandaPaymentService.handlePaymentCallback(
                transaction_id,
                status,
                external_transaction_id,
                message
            );

            if (result.success && result.status === 'completed') {
                // Send confirmation email
                const [donation] = await pool.query('SELECT * FROM donations WHERE id = ?', [result.donationId]);
                if (donation[0]?.donor_email) {
                    await EmailService.sendDonationConfirmation(donation[0].donor_email, {
                        amount: `FRW ${donation[0].amount.toLocaleString()}`,
                        program: donation[0].program_id ? await getProgramName(donation[0].program_id) : 'General Fund',
                        transactionId: transaction_id
                    });
                }

                // Update program raised amount
                if (donation[0]?.program_id) {
                    await ProgramModel.updateRaisedAmount(donation[0].program_id);
                }

                // Notify admin via socket
                const io = req.app.get('io');
                if (io) {
                    io.to('admin').emit('donation_update', {
                        id: result.donationId,
                        amount: donation[0]?.amount,
                        currency: 'FRW',
                        donorName: donation[0]?.donor_name,
                        paymentMethod: provider
                    });
                }
            }

            res.json({ success: true, status: result.status });
        } catch (error) {
            console.error('Payment callback error:', error);
            res.status(500).json({ success: false, message: 'Failed to process callback' });
        }
    },

    async create(req, res) {
        try {
            const { 
                amount, program_id, donor_name, donor_email, payment_method, 
                is_recurring, recurring_interval, message, anonymous, currency,
                stripe_payment_intent_id, paypal_transaction_id
            } = req.body;
            
            const user_id = req.user ? req.user.id : null;
            const transaction_id = `TXN-${uuidv4()}`;
            const finalProgramId = program_id && program_id !== '' ? program_id : null;
            const finalCurrency = currency || 'USD';

            const [result] = await pool.query(
                `INSERT INTO donations (user_id, program_id, amount, currency, donor_name, donor_email, payment_method, transaction_id, stripe_payment_intent_id, paypal_transaction_id, is_recurring, recurring_interval, message, anonymous, payment_status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed')`,
                [user_id, finalProgramId, amount, finalCurrency, donor_name || req.user?.name, donor_email || req.user?.email, payment_method || 'stripe', transaction_id, stripe_payment_intent_id, paypal_transaction_id, is_recurring || false, recurring_interval, message, anonymous || false]
            );

            if (finalProgramId) {
                await ProgramModel.updateRaisedAmount(finalProgramId);
            }

            const receiptNumber = await ReceiptService.createReceiptRecord(result.insertId);

            if (donor_email || req.user?.email) {
                const email = donor_email || req.user.email;
                const userName = donor_name || req.user?.name || 'Valued Donor';
                
                await EmailService.sendDonationConfirmation(email, {
                    amount: `${finalCurrency}${amount}`,
                    program: finalProgramId ? await getProgramName(finalProgramId) : 'General Fund',
                    transactionId: transaction_id
                });
            }

            io = req.app.get('io');
            if (io) {
                io.to('admin').emit('donation_update', {
                    id: result.insertId,
                    amount,
                    currency: finalCurrency,
                    donorName: anonymous ? 'Anonymous' : (donor_name || req.user?.name)
                });
            }

            res.status(201).json({
                success: true,
                message: 'Donation successful',
                data: {
                    id: result.insertId,
                    transaction_id,
                    amount,
                    currency: finalCurrency,
                    receiptNumber
                }
            });
        } catch (error) {
            console.error('Donation error:', error);
            res.status(500).json({ success: false, message: 'Donation failed' });
        }
    },

    async getPaymentMethods(req, res) {
        try {
            const methods = await PaymentService.getActivePaymentMethods();
            const currencies = await PaymentService.getCurrencies();
            const plans = await PaymentService.getSubscriptionPlans();
            const defaultCurrency = await PaymentService.getDefaultCurrency();

            res.json({
                success: true,
                data: {
                    paymentMethods: methods,
                    currencies,
                    subscriptionPlans: plans,
                    defaultCurrency
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch payment data' });
        }
    },

    async getReceipt(req, res) {
        try {
            const donationId = parseInt(req.params.id);
            
            const pdfBuffer = await ReceiptService.generatePDFReceipt(donationId);
            
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=receipt-${donationId}.pdf`);
            res.send(pdfBuffer);
        } catch (error) {
            console.error('Receipt error:', error);
            res.status(500).json({ success: false, message: 'Failed to generate receipt' });
        }
    },

    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const offset = (page - 1) * limit;

            let whereClause = 'WHERE 1=1';
            const params = [];

            if (req.user && req.user.role !== 'admin') {
                whereClause += ' AND (d.user_id = ? OR d.anonymous = false)';
                params.push(req.user.id);
            }

            if (req.query.program_id) {
                whereClause += ' AND d.program_id = ?';
                params.push(req.query.program_id);
            }

            if (req.query.status) {
                whereClause += ' AND d.payment_status = ?';
                params.push(req.query.status);
            }

            const [rows] = await pool.query(`
                SELECT d.*, p.title as program_title, u.name as donor_name_full
                FROM donations d
                LEFT JOIN programs p ON d.program_id = p.id
                LEFT JOIN users u ON d.user_id = u.id
                ${whereClause}
                ORDER BY d.created_at DESC
                LIMIT ? OFFSET ?
            `, [...params, limit, offset]);

            const [total] = await pool.query(`SELECT COUNT(*) as count FROM donations d ${whereClause}`, params);

            res.json({
                success: true,
                data: rows,
                pagination: { page, limit, total: total[0].count, pages: Math.ceil(total[0].count / limit) }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch donations' });
        }
    },

    async getUserDonations(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const offset = (page - 1) * limit;

            const [rows] = await pool.query(`
                SELECT d.*, p.title as program_title
                FROM donations d
                LEFT JOIN programs p ON d.program_id = p.id
                WHERE d.user_id = ?
                ORDER BY d.created_at DESC
                LIMIT ? OFFSET ?
            `, [req.user.id, limit, offset]);

            const [total] = await pool.query('SELECT COUNT(*) as count FROM donations WHERE user_id = ?', [req.user.id]);

            const [sumResult] = await pool.query('SELECT COALESCE(SUM(amount), 0) as total FROM donations WHERE user_id = ? AND payment_status = "completed"', [req.user.id]);

            res.json({
                success: true,
                data: rows,
                totalDonated: sumResult[0].total,
                pagination: { page, limit, total: total[0].count, pages: Math.ceil(total[0].count / limit) }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch donations' });
        }
    },

    async getStats(req, res) {
        try {
            const [totalDonations] = await pool.query('SELECT COUNT(*) as count FROM donations WHERE payment_status = "completed"');
            const [totalAmount] = await pool.query('SELECT COALESCE(SUM(amount), 0) as total FROM donations WHERE payment_status = "completed"');
            const [averageDonation] = await pool.query('SELECT COALESCE(AVG(amount), 0) as avg FROM donations WHERE payment_status = "completed"');

            const [monthlyDonations] = await pool.query(`
                SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count, SUM(amount) as total
                FROM donations
                WHERE payment_status = 'completed' AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY month ASC
            `);

            const [topPrograms] = await pool.query(`
                SELECT p.id, p.title, COUNT(d.id) as donations, COALESCE(SUM(d.amount), 0) as total
                FROM programs p
                LEFT JOIN donations d ON p.id = d.program_id AND d.payment_status = 'completed'
                GROUP BY p.id
                ORDER BY total DESC
                LIMIT 5
            `);

            const [currencyBreakdown] = await pool.query(`
                SELECT currency, COUNT(*) as count, SUM(amount) as total
                FROM donations
                WHERE payment_status = 'completed'
                GROUP BY currency
            `);

            res.json({
                success: true,
                data: {
                    totalDonations: totalDonations[0].count,
                    totalAmount: totalAmount[0].total,
                    averageDonation: Math.round(averageDonation[0].avg * 100) / 100,
                    monthlyDonations,
                    topPrograms,
                    currencyBreakdown
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch stats' });
        }
    }
};

async function getProgramName(programId) {
    const [program] = await pool.query('SELECT title FROM programs WHERE id = ?', [programId]);
    return program[0]?.title || 'General Fund';
}

module.exports = DonationController;