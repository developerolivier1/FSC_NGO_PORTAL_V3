require('dotenv').config();

const SMSService = {
    async sendSMS(to, message) {
        const provider = process.env.SMS_PROVIDER || 'twilio';
        
        try {
            switch (provider) {
                case 'twilio':
                    return await this.sendViaTwilio(to, message);
                case 'nexmo':
                    return await this.sendViaNexmo(to, message);
                case 'africastalking':
                    return await this.sendViaAfricaStalking(to, message);
                default:
                    return await this.sendMockSMS(to, message);
            }
        } catch (error) {
            console.error('SMS send error:', error);
            throw error;
        }
    },

    async sendViaTwilio(to, message) {
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        const fromNumber = process.env.TWILIO_PHONE_NUMBER;

        if (!accountSid || !authToken || !fromNumber) {
            console.warn('Twilio not configured, using mock SMS');
            return await this.sendMockSMS(to, message);
        }

        const client = require('twilio')(accountSid, authToken);
        
        const formattedNumber = this.formatPhoneNumber(to);
        
        const result = await client.messages.create({
            body: message,
            from: fromNumber,
            to: formattedNumber
        });

        return {
            success: true,
            messageId: result.sid,
            provider: 'twilio',
            to: formattedNumber
        };
    },

    async sendViaNexmo(to, message) {
        const apiKey = process.env.NEXMO_API_KEY;
        const apiSecret = process.env.NEXMO_API_SECRET;
        const fromNumber = process.env.NEXMO_PHONE_NUMBER;

        if (!apiKey || !apiSecret) {
            return await this.sendMockSMS(to, message);
        }

        const Nexmo = require('nexmo');
        const nexmo = new Nexmo({ apiKey, apiSecret });

        return new Promise((resolve, reject) => {
            nexmo.message.sendSms(fromNumber, to, message, (err, response) => {
                if (err) {
                    reject(err);
                } else {
                    resolve({
                        success: true,
                        messageId: response.messages[0]['message-id'],
                        provider: 'nexmo',
                        to: to
                    });
                }
            });
        });
    },

    async sendViaAfricaStalking(to, message) {
        const apiKey = process.env.AFRICASTALKING_API_KEY;
        const username = process.env.AFRICASTALKING_USERNAME || 'sandbox';

        if (!apiKey) {
            return await this.sendMockSMS(to, message);
        }

        const AfricaStalking = require('africastalking');
        const at = new AfricaStalking({ apiKey, username });

        const result = await at.SMS.send({ to, message });

        return {
            success: true,
            messageId: result.SMSMessageData.Recipients[0].messageId,
            provider: 'africastalking',
            to: to
        };
    },

    async sendMockSMS(to, message) {
        console.log('========== MOCK SMS ==========');
        console.log('To:', to);
        console.log('Message:', message);
        console.log('================================');

        return {
            success: true,
            messageId: `MOCK-${Date.now()}`,
            provider: 'mock',
            to: to,
            mock: true
        };
    },

    formatPhoneNumber(phone) {
        let formatted = phone.replace(/\D/g, '');
        
        if (!formatted.startsWith('+')) {
            if (formatted.startsWith('1') && formatted.length === 11) {
                formatted = '+' + formatted;
            } else if (formatted.length === 10) {
                formatted = '+1' + formatted;
            } else {
                formatted = '+' + formatted;
            }
        }
        
        return formatted;
    },

    async notifyAdminNewDonation(donationData) {
        const adminPhone = process.env.ADMIN_PHONE;
        if (!adminPhone) {
            console.log('Admin phone not configured for SMS notification');
            return null;
        }

        const message = `New Donation Received!
        
Amount: $${donationData.amount}
Donor: ${donationData.donor_name || 'Anonymous'}
Program: ${donationData.program_title || 'General Fund'}
Transaction ID: ${donationData.transaction_id}

- FSC NGO Portal`;

        return await this.sendSMS(adminPhone, message);
    },

    async notifyAdminNewContact(data) {
        const adminPhone = process.env.ADMIN_PHONE;
        if (!adminPhone) {
            console.log('Admin phone not configured for SMS notification');
            return null;
        }

        const message = `New Contact Form Submission!

Name: ${data.name}
Email: ${data.email}
Subject: ${data.subject}

${data.message.substring(0, 100)}...

- FSC NGO Portal`;

        return await this.sendSMS(adminPhone, message);
    },

    async notifyAdminNewUser(userData) {
        const adminPhone = process.env.ADMIN_PHONE;
        if (!adminPhone) {
            console.log('Admin phone not configured for SMS notification');
            return null;
        }

        const message = `New User Registration!

Name: ${userData.name}
Email: ${userData.email}
Role: ${userData.role}

- FSC NGO Portal`;

        return await this.sendSMS(adminPhone, message);
    }
};

module.exports = SMSService;
