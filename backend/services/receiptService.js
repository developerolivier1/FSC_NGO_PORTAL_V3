const pool = require('../config/database');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const ReceiptService = {
    async generatePDFReceipt(donationId) {
        const [donation] = await pool.query(
            'SELECT d.*, p.title as program_title, u.name as user_name, u.email as user_email FROM donations d LEFT JOIN programs p ON d.program_id = p.id LEFT JOIN users u ON d.user_id = u.id WHERE d.id = ?',
            [donationId]
        );

        if (!donation[0]) {
            throw new Error('Donation not found');
        }

        const d = donation[0];
        
        const [settings] = await pool.query(
            "SELECT setting_value FROM admin_settings WHERE setting_key = 'organization_name'"
        );
        const orgName = settings[0]?.setting_value || 'FSC NGO';
        
        const [addressSettings] = await pool.query(
            "SELECT setting_value FROM admin_settings WHERE setting_key = 'organization_address'"
        );
        const orgAddress = addressSettings[0]?.setting_value || '';

        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({ margin: 50 });
            const chunks = [];
            
            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => {
                const pdfBuffer = Buffer.concat(chunks);
                resolve(pdfBuffer);
            });
            doc.on('error', reject);

            doc.font('Helvetica-Bold')
              .fontSize(20)
              .text(orgName, { align: 'center' });
            
            doc.moveDown();
            doc.font('Helvetica')
              .fontSize(10)
              .text(orgAddress, { align: 'center' });
            
            doc.moveDown(2);
            doc.fontSize(16)
              .text('DONATION RECEIPT', { align: 'center' });
            
            doc.moveDown();
            
            const receiptNumber = `FSC-${Date.now().toString(36).toUpperCase()}`;
            doc.fontSize(12)
              .text(`Receipt #: ${receiptNumber}`, { align: 'center' });
            
            doc.moveDown(2);
            
            doc.fontSize(12);
            doc.text(`Date: ${new Date(d.created_at).toLocaleDateString()}`);
            
            doc.moveDown();
            
            doc.text(`Donor Name: ${d.donor_name || d.user_name || 'Anonymous'}`);
            doc.text(`Donor Email: ${d.donor_email || d.user_email || 'N/A'}`);
            
            doc.moveDown();
            
            doc.text(`Amount: ${d.currency || '$'}${parseFloat(d.amount).toFixed(2)}`);
            
            if (d.program_id) {
                doc.text(`Program: ${d.program_title || 'General Fund'}`);
            } else {
                doc.text(`Program: General Fund`);
            }
            
            doc.text(`Payment Method: ${d.payment_method || 'Online'}`);
            doc.text(`Status: ${d.payment_status || 'Completed'}`);
            
            doc.moveDown(2);
            
            doc.font('Helvetica-Oblique')
              .fontSize(10)
              .text('Thank you for your generous donation!', { align: 'center' });
            
            doc.moveDown();
            
            doc.font('Helvetica')
              .fontSize(8)
              .text('This receipt is valid for tax deduction purposes.', { align: 'center' });
            
            doc.end();
        });
    },

    async getReceiptByDonationId(donationId) {
        const [receipt] = await pool.query(
            'SELECT * FROM donation_receipts WHERE donation_id = ?',
            [donationId]
        );
        return receipt[0];
    },

    async createReceiptRecord(donationId) {
        const receiptNumber = `FSC-${Date.now().toString(36).toUpperCase()}`;
        
        await pool.query(
            'INSERT INTO donation_receipts (donation_id, receipt_number) VALUES (?, ?)',
            [donationId, receiptNumber]
        );

        return receiptNumber;
    }
};

module.exports = ReceiptService;