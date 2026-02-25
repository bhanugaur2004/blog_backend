const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const { sendContactEmail } = require('../controllers/contactController');

const router = express.Router();

// Rate limiter: max 5 contact requests per 15 minutes per IP
const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: 'Too many messages sent. Please try again after 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Validation & sanitization middleware
const validateContact = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Full name is required')
        .isLength({ max: 100 })
        .withMessage('Name must be under 100 characters')
        .escape(),
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please enter a valid email address')
        .normalizeEmail(),
    body('subject')
        .trim()
        .notEmpty()
        .withMessage('Subject is required')
        .isLength({ max: 200 })
        .withMessage('Subject must be under 200 characters')
        .escape(),
    body('message')
        .trim()
        .notEmpty()
        .withMessage('Message is required')
        .isLength({ max: 5000 })
        .withMessage('Message must be under 5000 characters'),
];

// POST /api/contact
router.post('/', contactLimiter, validateContact, sendContactEmail);

module.exports = router;
