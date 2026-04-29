const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const https = require('https');
const querystring = require('querystring');

const MTN_ENV = process.env.MTN_ENVIRONMENT || 'sandbox';
const AIRTEL_ENV = process.env.AIRTEL_ENVIRONMENT || 'sandbox';

const MTN_BASE_URL = MTN_ENV === 'production' 
    ? 'momodeveloper.mtn.com' 
    : 'sandbox.momodeveloper.mtn.com';

const AIRTEL_BASE_URL = AIRTEL_ENV === 'production'
    ? 'api.airtel.africa'
    : 'api-mock.airtelafrica.com';

function httpRequest(opts, postData) {
    return new Promise(function(resolve, reject) {
        var req = https.request(opts, function(res) {
            var body = '';
            res.on('data', function(chunk) { body += chunk; });
            res.on('end', function() {
                try {
                    resolve(JSON.parse(body));
                } catch(e) {
                    resolve({raw: body});
                }
            });
        });
        req.on('error', reject);
        if (postData) req.write(postData);
        req.end();
    });
}

// Token cache
let mtnTokenCache = { token: null, expiresAt: 0 };
let airtelTokenCache = { token: null, expiresAt: 0 };

const RwandaPaymentService = {
    // Validate Rwandan phone numbers
    validatePhoneNumber(phone, provider) {
        const cleaned = phone.replace(/\D/g, '');
        
        if (provider === 'mtn') {
            return /^(\d{10})$/.test(cleaned) && /^(078|079)/.test(cleaned);
        } else if (provider === 'airtel') {
            return /^(\d{10})$/.test(cleaned) && /^(072|073)/.test(cleaned);
        }
        
        // Accept any valid Rwandan format (078, 079 for MTN; 072, 073 for Airtel)
        return /^(\d{10})$/.test(cleaned) && /^(078|079|072|073)/.test(cleaned);
    },

    // Format phone number to standard format
    formatPhoneNumber(phone) {
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.startsWith('250')) {
            return cleaned;
        }
        if (cleaned.startsWith('0')) {
            return '25' + cleaned;
        }
        return '250' + cleaned;
    },

    // Validate donation amount (minimum 100 FRW)
    validateAmount(amount) {
        const minAmount = 100; // FRW
        const maxAmount = 5000000; // 5M FRW
        
        if (amount < minAmount) {
            return { valid: false, error: `Minimum donation is ${minAmount} FRW` };
        }
        if (amount > maxAmount) {
            return { valid: false, error: `Maximum donation is ${maxAmount.toLocaleString()} FRW` };
        }
        
        return { valid: true };
    },

    // Initialize MTN Mobile Money payment
    async initiateMTNPayment(phoneNumber, amount, donationId, donorName) {
        const transactionId = `MTN-${Date.now()}-${uuidv4().slice(0, 8)}`;
        const formattedPhone = this.formatPhoneNumber(phoneNumber);
        const isProduction = process.env.NODE_ENV === 'production' && process.env.MTN_SUBSCRIPTION_KEY;
        
        try {
            await pool.query(
                `INSERT INTO mobile_money_transactions 
                (donation_id, transaction_id, phone_number, provider, amount, currency, status)
                VALUES (?, ?, ?, 'mtn', ?, 'FRW', 'initiated')`,
                [donationId, transactionId, formattedPhone, amount]
            );

            let apiResponse;
            if (isProduction) {
                apiResponse = await this.callMTNApi(transactionId, formattedPhone, amount, donorName);
            } else {
                apiResponse = await this.simulateMTNApiCall(transactionId, formattedPhone, amount, donorName);
            }

            return {
                success: true,
                transactionId,
                status: 'initiated',
                message: isProduction 
                    ? 'Payment request sent to your phone. Please confirm on your mobile.'
                    : 'Mock payment initiated (sandbox mode). Use test PIN.',
                externalTransactionId: apiResponse.externalId
            };
        } catch (error) {
            console.error('MTN Payment error:', error);
            
            await pool.query(
                'UPDATE mobile_money_transactions SET status = ?, response_message = ? WHERE transaction_id = ?',
                ['failed', error.message, transactionId]
            );

            return {
                success: false,
                transactionId,
                status: 'failed',
                message: 'Failed to initiate MTN payment. Please try again.'
            };
        }
    },

    // Initialize Airtel Money payment
    async initiateAirtelPayment(phoneNumber, amount, donationId, donorName) {
        const transactionId = `AIR-${Date.now()}-${uuidv4().slice(0, 8)}`;
        const formattedPhone = this.formatPhoneNumber(phoneNumber);
        const isProduction = process.env.NODE_ENV === 'production' && process.env.AIRTEL_API_KEY;
        
        try {
            await pool.query(
                `INSERT INTO mobile_money_transactions 
                (donation_id, transaction_id, phone_number, provider, amount, currency, status)
                VALUES (?, ?, ?, 'airtel', ?, 'FRW', 'initiated')`,
                [donationId, transactionId, formattedPhone, amount]
            );

            let apiResponse;
            if (isProduction) {
                apiResponse = await this.callAirtelApi(transactionId, formattedPhone, amount, donorName);
            } else {
                apiResponse = await this.simulateAirtelApiCall(transactionId, formattedPhone, amount, donorName);
            }

            return {
                success: true,
                transactionId,
                status: 'initiated',
                message: isProduction 
                    ? 'Payment request sent to your phone. Please confirm on your mobile.'
                    : 'Mock payment initiated (sandbox mode). Use test PIN.',
                externalTransactionId: apiResponse.externalId
            };
        } catch (error) {
            console.error('Airtel Payment error:', error);
            
            await pool.query(
                'UPDATE mobile_money_transactions SET status = ?, response_message = ? WHERE transaction_id = ?',
                ['failed', error.message, transactionId]
            );

            return {
                success: false,
                transactionId,
                status: 'failed',
                message: 'Failed to initiate Airtel payment. Please try again.'
            };
        }
    },

    // Simulate MTN API call (for sandbox/testing)
    async simulateMTNApiCall(transactionId, phoneNumber, amount, donorName) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return {
            status: 'success',
            externalId: `MTN_EXT_${Date.now()}`,
            output: 'Success'
        };
    },

    // Real MTN MoMo API call
    async callMTNApi(transactionId, phoneNumber, amount, donorName) {
        const subscriptionKey = process.env.MTN_SUBSCRIPTION_KEY;
        const clientId = process.env.MTN_CLIENT_ID;
        const clientSecret = process.env.MTN_CLIENT_SECRET;
        
        if (!subscriptionKey || !clientId || !clientSecret) {
            throw new Error('MTN API credentials not configured');
        }

        const accessToken = await this.getMTNAccessToken();
        
        const payload = JSON.stringify({
            amount: amount.toString(),
            currency: 'RWF',
            externalId: transactionId,
            payer: {
                partyIdType: 'MSISDN',
                partyId: phoneNumber
            },
            payerMessage: `Donation to FSC NGO from ${donorName}`,
            payeeNote: `Thank you for your donation!`
        });

        const response = await httpRequest({
            hostname: MTN_BASE_URL,
            path: '/collection/v1_0/requesttopay',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'X-Target-Environment': MTN_ENV,
                'Content-Type': 'application/json',
                'Ocp-Apim-Subscription-Key': subscriptionKey,
                'Content-Length': Buffer.byteLength(payload)
            }
        }, payload);

        return {
            status: 'success',
            externalId: response?.resourceReference || transactionId,
            output: response
        };
    },

    // Get MTN OAuth token
    async getMTNAccessToken() {
        const clientId = process.env.MTN_CLIENT_ID;
        const clientSecret = process.env.MTN_CLIENT_SECRET;
        
        const authString = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
        const postData = querystring.stringify({ grant_type: 'client_credentials' });
        
        const response = await httpRequest({
            hostname: MTN_BASE_URL,
            path: '/collection/token',
            method: 'POST',
            headers: {
                'Authorization': `Basic ${authString}`,
                'Content-Type': 'application/x-www-form-urlencoded',
                'Ocp-Apim-Subscription-Key': process.env.MTN_SUBSCRIPTION_KEY,
                'Content-Length': Buffer.byteLength(postData)
            }
        }, postData);

        return response.access_token;
    },

    // Simulate Airtel API call (for sandbox/testing)
    async simulateAirtelApiCall(transactionId, phoneNumber, amount, donorName) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return {
            status: 'success',
            externalId: `AIR_EXT_${Date.now()}`,
            output: 'Success'
        };
    },

    // Real Airtel Money API call
    async callAirtelApi(transactionId, phoneNumber, amount, donorName) {
        const apiKey = process.env.AIRTEL_API_KEY;
        const apiSecret = process.env.AIRTEL_API_SECRET;
        
        if (!apiKey || !apiSecret) {
            throw new Error('Airtel API credentials not configured');
        }

        const accessToken = await this.getAirtelAccessToken();
        
        const payload = JSON.stringify({
            reference: transactionId,
            subscriber: {
                countryCode: '250',
                msisdn: phoneNumber.replace('250', '')
            },
            amount: {
                amount: amount.toString(),
                currency: 'RWF'
            },
            transaction: {
                ref: transactionId,
                type: 'MerchantPayment'
            }
        });

        const response = await httpRequest({
            hostname: AIRTEL_BASE_URL,
            path: '/standard/v1/payments',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                'X-Country': 'RW',
                'X-API-Key': apiKey,
                'Content-Length': Buffer.byteLength(payload)
            }
        }, payload);

        return {
            status: 'success',
            externalId: response?.data?.reference || transactionId,
            output: response
        };
    },

    // Get Airtel OAuth token
    async getAirtelAccessToken() {
        const apiKey = process.env.AIRTEL_API_KEY;
        const apiSecret = process.env.AIRTEL_API_SECRET;
        
        const postData = querystring.stringify({
            grant_type: 'client_credentials',
            client_id: apiKey,
            client_secret: apiSecret
        });
        
        const response = await httpRequest({
            hostname: AIRTEL_BASE_URL,
            path: '/standard/v1/oauth/merchant/token',
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'X-Country': 'RW',
                'Content-Length': Buffer.byteLength(postData)
            }
        }, postData);

        return response.access_token;
    },

    // Check payment status
    async checkPaymentStatus(transactionId) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM mobile_money_transactions WHERE transaction_id = ?',
                [transactionId]
            );
            
            if (rows.length === 0) {
                return { success: false, message: 'Transaction not found' };
            }
            
            return {
                success: true,
                status: rows[0].status,
                amount: rows[0].amount,
                phoneNumber: rows[0].phone_number,
                provider: rows[0].provider
            };
        } catch (error) {
            console.error('Check payment status error:', error);
            return { success: false, message: 'Failed to check payment status' };
        }
    },

    // Handle payment callback/webhook from MTN/Airtel
    async handlePaymentCallback(transactionId, status, externalTransactionId, responseMessage) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM mobile_money_transactions WHERE transaction_id = ? OR external_transaction_id = ?',
                [transactionId, externalTransactionId]
            );
            
            if (rows.length === 0) {
                return { success: false, message: 'Transaction not found' };
            }
            
            const transaction = rows[0];
            let newStatus = status;
            
            if (status === 'completed') {
                newStatus = 'completed';
                await pool.query(
                    'UPDATE mobile_money_transactions SET status = ?, external_transaction_id = ?, response_message = ?, completed_at = NOW() WHERE id = ?',
                    [newStatus, externalTransactionId, responseMessage, transaction.id]
                );
                
                // Update donation status
                await pool.query(
                    'UPDATE donations SET payment_status = ? WHERE id = ?',
                    ['completed', transaction.donation_id]
                );
                
                return { success: true, status: 'completed', donationId: transaction.donation_id };
            } else if (status === 'failed') {
                newStatus = 'failed';
                await pool.query(
                    'UPDATE mobile_money_transactions SET status = ?, response_message = ? WHERE id = ?',
                    [newStatus, responseMessage, transaction.id]
                );
                
                // Update donation status
                await pool.query(
                    'UPDATE donations SET payment_status = ? WHERE id = ?',
                    ['failed', transaction.donation_id]
                );
            }
            
            return { success: true, status: newStatus };
        } catch (error) {
            console.error('Handle callback error:', error);
            return { success: false, message: 'Failed to process callback' };
        }
    },

    // Get payment statistics by provider
    async getPaymentStats() {
        try {
            const [mtnStats] = await pool.query(`
                SELECT COUNT(*) as count, SUM(amount) as total 
                FROM mobile_money_transactions 
                WHERE provider = 'mtn' AND status = 'completed'
            `);
            
            const [airtelStats] = await pool.query(`
                SELECT COUNT(*) as count, SUM(amount) as total 
                FROM mobile_money_transactions 
                WHERE provider = 'airtel' AND status = 'completed'
            `);
            
            return {
                mtn: {
                    count: mtnStats[0].count || 0,
                    total: mtnStats[0].total || 0
                },
                airtel: {
                    count: airtelStats[0].count || 0,
                    total: airtelStats[0].total || 0
                }
            };
        } catch (error) {
            console.error('Get payment stats error:', error);
            return { mtn: { count: 0, total: 0 }, airtel: { count: 0, total: 0 } };
        }
    },

    // Check payment status from MTN API
    async checkMTNApiStatus(transactionId, externalTransactionId) {
        const isProduction = process.env.NODE_ENV === 'production' && process.env.MTN_SUBSCRIPTION_KEY;
        
        if (!isProduction) {
            return { status: 'pending', output: 'mock' };
        }

        try {
            const accessToken = await this.getMTNCachedToken();
            const refId = externalTransactionId || transactionId;
            
            const response = await httpRequest({
                hostname: MTN_BASE_URL,
                path: `/collection/v1_0/requesttopay/${refId}`,
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'X-Target-Environment': MTN_ENV,
                    'Ocp-Apim-Subscription-Key': process.env.MTN_SUBSCRIPTION_KEY
                }
            });

            return {
                status: response.status || 'pending',
                financialTransactionId: response.financialTransactionId,
                output: response
            };
        } catch (error) {
            if (error.code === 'ENOTFOUND' || error.statusCode === 404) {
                return { status: 'not_found' };
            }
            console.error('MTN status check error:', error);
            return { status: 'error', message: error.message };
        }
    },

    // Check payment status from Airtel API
    async checkAirtelApiStatus(transactionId, externalTransactionId) {
        const isProduction = process.env.NODE_ENV === 'production' && process.env.AIRTEL_API_KEY;
        
        if (!isProduction) {
            return { status: 'pending', output: 'mock' };
        }

        try {
            const accessToken = await this.getAirtelCachedToken();
            const refId = externalTransactionId || transactionId;
            
            const response = await httpRequest({
                hostname: AIRTEL_BASE_URL,
                path: `/standard/v1/payments/${refId}`,
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'X-Country': 'RW',
                    'X-API-Key': process.env.AIRTEL_API_KEY
                }
            });

            return {
                status: response?.data?.status || 'pending',
                output: response
            };
        } catch (error) {
            if (error.code === 'ENOTFOUND' || error.statusCode === 404) {
                return { status: 'not_found' };
            }
            console.error('Airtel status check error:', error);
            return { status: 'error', message: error.message };
        }
    },

    // Get cached MTN token with refresh
    async getMTNCachedToken() {
        const now = Date.now();
        if (mtnTokenCache.token && mtnTokenCache.expiresAt > now) {
            return mtnTokenCache.token;
        }
        
        const token = await this.getMTNAccessToken();
        mtnTokenCache = { token, expiresAt: now + (55 * 60 * 1000) };
        return token;
    },

    // Get cached Airtel token with refresh
    async getAirtelCachedToken() {
        const now = Date.now();
        if (airtelTokenCache.token && airtelTokenCache.expiresAt > now) {
            return airtelTokenCache.token;
        }
        
        const token = await this.getAirtelAccessToken();
        airtelTokenCache = { token, expiresAt: now + (55 * 60 * 1000) };
        return token;
    },

    // Check and update pending payments
    async syncPendingPayments() {
        try {
            const [pending] = await pool.query(
                `SELECT * FROM mobile_money_transactions 
                WHERE status = 'initiated' 
                AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)`
            );

            for (const tx of pending) {
                let apiStatus;
                if (tx.provider === 'mtn') {
                    apiStatus = await this.checkMTNApiStatus(tx.transaction_id, tx.external_transaction_id);
                } else if (tx.provider === 'airtel') {
                    apiStatus = await this.checkAirtelApiStatus(tx.transaction_id, tx.external_transaction_id);
                }

                if (apiStatus?.status === 'success' || apiStatus?.status === 'completed') {
                    await this.handlePaymentCallback(tx.transaction_id, 'completed', tx.external_transaction_id, 'Paid via API');
                } else if (apiStatus?.status === 'failed' || apiStatus?.status === 'FAILED') {
                    await this.handlePaymentCallback(tx.transaction_id, 'failed', tx.external_transaction_id, 'Payment failed');
                }
            }

            return { synced: pending.length };
        } catch (error) {
            console.error('Sync pending payments error:', error);
            return { synced: 0 };
        }
    }
};

module.exports = RwandaPaymentService;