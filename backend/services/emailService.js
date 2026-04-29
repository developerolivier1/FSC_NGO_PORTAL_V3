const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

const EmailService = {
    async sendPasswordResetEmail(email, resetToken) {
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
        
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@fscngo.org',
            to: email,
            subject: 'Password Reset Request - FSC NGO Portal',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background-color: #2ecc71; padding: 20px; text-align: center;">
                        <h1 style="color: white; margin: 0;">FSC NGO Portal</h1>
                    </div>
                    <div style="padding: 30px; background-color: #f9f9f9;">
                        <h2>Password Reset Request</h2>
                        <p>Hello,</p>
                        <p>You have requested to reset your password. Click the button below to reset it:</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${resetUrl}" style="background-color: #2ecc71; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
                        </div>
                        <p>Or copy this link: <a href="${resetUrl}">${resetUrl}</a></p>
                        <p><strong>This link expires in 1 hour.</strong></p>
                        <p>If you didn't request this, please ignore this email.</p>
                        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                        <p style="color: #666; font-size: 12px;">FSC NGO Portal - Empowering Communities</p>
                    </div>
                </div>
            `
        };

        try {
            await transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Email send error:', error);
            return false;
        }
    },

    async sendWelcomeEmail(email, name) {
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@fscngo.org',
            to: email,
            subject: 'Welcome to FSC NGO Portal',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background-color: #2ecc71; padding: 20px; text-align: center;">
                        <h1 style="color: white; margin: 0;">FSC NGO Portal</h1>
                    </div>
                    <div style="padding: 30px; background-color: #f9f9f9;">
                        <h2>Welcome, ${name}!</h2>
                        <p>Thank you for joining FSC NGO Portal. Your account has been successfully created.</p>
                        <p>You can now:</p>
                        <ul>
                            <li>Browse articles and programs</li>
                            <li>Make donations</li>
                            <li>Participate in events</li>
                            <li>Connect with our community</li>
                        </ul>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" style="background-color: #2ecc71; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Get Started</a>
                        </div>
                        <p>Thank you for supporting our mission!</p>
                        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                        <p style="color: #666; font-size: 12px;">FSC NGO Portal - Empowering Communities</p>
                    </div>
                </div>
            `
        };

        try {
            await transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Email send error:', error);
            return false;
        }
    },

    async sendDonationConfirmation(email, donationDetails) {
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@fscngo.org',
            to: email,
            subject: 'Donation Confirmation - FSC NGO Portal',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background-color: #2ecc71; padding: 20px; text-align: center;">
                        <h1 style="color: white; margin: 0;">FSC NGO Portal</h1>
                    </div>
                    <div style="padding: 30px; background-color: #f9f9f9;">
                        <h2>Thank You for Your Donation!</h2>
                        <p>Your donation has been received successfully.</p>
                        <div style="background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0;">
                            <p><strong>Amount:</strong> $${donationDetails.amount}</p>
                            <p><strong>Program:</strong> ${donationDetails.program || 'General Fund'}</p>
                            <p><strong>Transaction ID:</strong> ${donationDetails.transactionId}</p>
                            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                        </div>
                        <p>Your generous support helps us continue our mission of empowering communities.</p>
                        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                        <p style="color: #666; font-size: 12px;">FSC NGO Portal - Empowering Communities</p>
                    </div>
                </div>
            `
        };

        try {
            await transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Email send error:', error);
            return false;
        }
    }
};

module.exports = EmailService;
