const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const xss = require('xss-clean');
const pool = require('../config/database');

const SecurityMiddleware = {
    rateLimiter: rateLimit({
        windowMs: 15 * 60 * 1000,
        max: process.env.NODE_ENV === 'production' ? 1000 : 10000,
        message: { success: false, message: 'Too many requests, please try again later' },
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            res.status(429).json({ success: false, message: 'Rate limit exceeded' });
        }
    }),

    authLimiter: rateLimit({
        windowMs: 15 * 60 * 1000,
        max: process.env.NODE_ENV === 'production' ? 50 : 200,
        message: { success: false, message: 'Too many login attempts, please try again later' },
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            res.status(429).json({ success: false, message: 'Too many login attempts, account locked for 15 minutes' });
        }
    }),

    apiLimiter: rateLimit({
        windowMs: 1 * 60 * 1000,
        max: process.env.NODE_ENV === 'production' ? 500 : 5000,
        message: { success: false, message: 'API rate limit exceeded' },
        standardHeaders: true,
        legacyHeaders: false
    }),

    helmet: helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
                scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
                imgSrc: ["'self'", 'data:', 'https:'],
                fontSrc: ["'self'", 'https://cdn.jsdelivr.net'],
                connectSrc: ["'self'", 'https://']
            }
        },
        crossOriginEmbedderPolicy: false
    }),

    xssClean: xss(),

    inputValidation: (req, res, next) => {
        const sanitizeInput = (obj) => {
            for (let key in obj) {
                if (typeof obj[key] === 'string') {
                    obj[key] = obj[key].trim();
                    if (obj[key] === '') {
                        delete obj[key];
                    }
                }
            }
            return obj;
        };

        if (req.body) req.body = sanitizeInput(req.body);
        if (req.query) req.query = sanitizeInput(req.query);
        if (req.params) req.params = sanitizeInput(req.params);

        next();
    },

    validatePasswordStrength: (password) => {
        const errors = [];
        
        if (password.length < 8) {
            errors.push('Password must be at least 8 characters');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('Password must contain at least one uppercase letter');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('Password must contain at least one lowercase letter');
        }
        if (!/[0-9]/.test(password)) {
            errors.push('Password must contain at least one number');
        }
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            errors.push('Password must contain at least one special character');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    },

    generateToken: (length = 32) => {
        const crypto = require('crypto');
        return crypto.randomBytes(length).toString('hex');
    },

    generateOTP: (length = 6) => {
        const crypto = require('crypto');
        return crypto.randomInt(Math.pow(10, length - 1), Math.pow(10, length)).toString();
    }
};

module.exports = SecurityMiddleware;