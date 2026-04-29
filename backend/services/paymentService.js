const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const pool = require('../config/database');

const PaymentService = {
    async getActivePaymentMethods() {
        const [methods] = await pool.query(
            'SELECT * FROM payment_methods WHERE is_active = TRUE ORDER BY display_order'
        );
        return methods;
    },

    async getPaymentMethodConfig(methodKey) {
        const [method] = await pool.query(
            'SELECT * FROM payment_methods WHERE method_key = ? AND is_active = TRUE',
            [methodKey]
        );
        return method[0];
    },

    async getCurrencies() {
        const [currencies] = await pool.query(
            'SELECT * FROM currencies WHERE is_active = TRUE'
        );
        return currencies;
    },

    async getDefaultCurrency() {
        const [currency] = await pool.query(
            'SELECT * FROM currencies WHERE is_default = TRUE'
        );
        return currency[0];
    },

    async getSubscriptionPlans() {
        const [plans] = await pool.query(
            'SELECT * FROM subscription_plans WHERE is_active = TRUE ORDER BY interval_count'
        );
        return plans;
    },

    async createStripePaymentIntent(amount, currency, email, metadata = {}) {
        try {
            const paymentIntent = await stripe.paymentIntents.create({
                amount: Math.round(amount * 100),
                currency: currency.toLowerCase(),
                receipt_email: email,
                metadata: {
                    ...metadata,
                    integration: 'FSC_NGO_Portal'
                }
            });

            await pool.query(
                'INSERT INTO payment_intents (payment_intent_id, amount, currency, client_secret, metadata) VALUES (?, ?, ?, ?, ?)',
                [paymentIntent.id, amount, currency, paymentIntent.client_secret, JSON.stringify(metadata)]
            );

            return {
                clientSecret: paymentIntent.client_secret,
                paymentIntentId: paymentIntent.id
            };
        } catch (error) {
            console.error('Stripe payment intent error:', error);
            throw error;
        }
    },

    async confirmStripePayment(paymentIntentId, donationId) {
        try {
            const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
            
            await pool.query(
                'UPDATE payment_intents SET status = ?, updated_at = NOW() WHERE payment_intent_id = ?',
                [paymentIntent.status, paymentIntentId]
            );

            return {
                status: paymentIntent.status,
                succeeded: paymentIntent.status === 'succeeded'
            };
        } catch (error) {
            console.error('Stripe confirm error:', error);
            throw error;
        }
    },

    async handleStripeWebhook(payload, signature) {
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        
        try {
            const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
            
            switch (event.type) {
                case 'payment_intent.succeeded':
                    const paymentIntent = event.data.object;
                    await this.handleSuccessfulPayment(paymentIntent.metadata.donationId, paymentIntent.id);
                    break;
                    
                case 'payment_intent.payment_failed':
                    const failedIntent = event.data.object;
                    await this.handleFailedPayment(failedIntent.metadata.donationId, failedIntent.id);
                    break;
            }
            
            return { received: true };
        } catch (error) {
            console.error('Webhook error:', error);
            throw error;
        }
    },

    async handleSuccessfulPayment(donationId, paymentIntentId) {
        await pool.query(
            'UPDATE donations SET payment_status = "completed", stripe_payment_intent_id = ? WHERE id = ?',
            [paymentIntentId, donationId]
        );
    },

    async handleFailedPayment(donationId, paymentIntentId) {
        await pool.query(
            'UPDATE donations SET payment_status = "failed", stripe_payment_intent_id = ? WHERE id = ?',
            [paymentIntentId, donationId]
        );
    },

    async createPayPalOrder(amount, currency) {
        const request = require('paypal-rest-sdk');
        
        const createOrderJson = {
            intent: 'CAPTURE',
            purchase_units: [{
                amount: {
                    currency_code: currency,
                    value: amount.toString()
                }
            }]
        };

        return new Promise((resolve, reject) => {
            request.order.create(createOrderJson, (error, order) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(order);
                }
            });
        });
    },

    async capturePayPalOrder(orderId) {
        const request = require('paypal-rest-sdk');

        return new Promise((resolve, reject) => {
            request.order.capture(orderId, {}, (error, capture) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(capture);
                }
            });
        });
    },

    generateReceiptNumber() {
        const prefix = 'FSC';
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `${prefix}-${timestamp}-${random}`;
    },

    async generateDonationReceipt(donation) {
        const receiptNumber = this.generateReceiptNumber();
        
        const orgSettings = await this.getOrganizationSettings();
        
        const receiptData = {
            receipt_number: receiptNumber,
            donation: {
                id: donation.id,
                amount: donation.amount,
                currency: donation.currency,
                payment_status: donation.payment_status,
                created_at: donation.created_at
            },
            donor: {
                name: donation.donor_name,
                email: donation.donor_email
            },
            organization: orgSettings,
            program: donation.program_id ? await this.getProgramDetails(donation.program_id) : null,
            generated_at: new Date().toISOString()
        };

        await pool.query(
            'INSERT INTO donation_receipts (donation_id, receipt_number) VALUES (?, ?)',
            [donation.id, receiptNumber]
        );

        return receiptData;
    },

    async getOrganizationSettings() {
        const [settings] = await pool.query(
            "SELECT setting_key, setting_value FROM admin_settings WHERE setting_key IN ('organization_name', 'organization_address', 'tax_deductible')"
        );
        
        const result = {};
        settings.forEach(s => {
            result[s.setting_key] = s.setting_value;
        });
        
        return result;
    },

    async getProgramDetails(programId) {
        const [program] = await pool.query(
            'SELECT id, title, description FROM programs WHERE id = ?',
            [programId]
        );
        return program[0];
    },

    async createRecurringDonation(donationId, interval) {
        const donation = await this.getDonationById(donationId);
        if (!donation) return null;

        const nextBillingDate = this.calculateNextBillingDate(interval);

        await pool.query(
            'UPDATE donations SET is_recurring = TRUE, subscription_id = ?, recurring_interval = ?, next_billing_date = ? WHERE id = ?',
            [donationId, interval, nextBillingDate, donationId]
        );

        return {
            subscriptionId: donationId,
            interval,
            nextBillingDate
        };
    },

    calculateNextBillingDate(interval) {
        const now = new Date();
        switch (interval) {
            case 'daily':
                now.setDate(now.getDate() + 1);
                break;
            case 'weekly':
                now.setDate(now.getDate() + 7);
                break;
            case 'monthly':
                now.setMonth(now.getMonth() + 1);
                break;
            case 'yearly':
                now.setFullYear(now.getFullYear() + 1);
                break;
        }
        return now;
    },

    async getDonationById(donationId) {
        const [donation] = await pool.query(
            'SELECT * FROM donations WHERE id = ?',
            [donationId]
        );
        return donation[0];
    },

    async processPaymentCallback(provider, data) {
        let donationId;
        let status;

        switch (provider) {
            case 'stripe':
                if (data.type === 'payment_intent.succeeded') {
                    donationId = data.object.metadata.donationId;
                    status = 'completed';
                } else if (data.type === 'payment_intent.payment_failed') {
                    donationId = data.object.metadata.donationId;
                    status = 'failed';
                }
                break;
                
            case 'paypal':
                if (data.status === 'COMPLETED') {
                    donationId = data.custom_id;
                    status = 'completed';
                }
                break;
        }

        if (donationId && status) {
            await pool.query(
                'UPDATE donations SET payment_status = ? WHERE id = ?',
                [status, donationId]
            );
        }

        return { processed: true };
    },

    convertCurrency(amount, fromCurrency, toCurrency) {
        return new Promise(async (resolve, reject) => {
            try {
                const [from] = await pool.query(
                    'SELECT exchange_rate FROM currencies WHERE currency_code = ?',
                    [fromCurrency]
                );
                const [to] = await pool.query(
                    'SELECT exchange_rate FROM currencies WHERE currency_code = ?',
                    [toCurrency]
                );
                
                if (!from[0] || !to[0]) {
                    reject(new Error('Currency not found'));
                    return;
                }
                
                const converted = (amount / from[0].exchange_rate) * to[0].exchange_rate;
                resolve(converted);
            } catch (error) {
                reject(error);
            }
        });
    }
};

module.exports = PaymentService;