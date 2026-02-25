const nodemailer = require('nodemailer');
const { validationResult } = require('express-validator');

// @desc    Send contact email
// @route   POST /api/contact
// @access  Public
const sendContactEmail = async (req, res) => {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map((e) => e.msg),
        });
    }

    const { name, email, subject, message } = req.body;

    try {
        // Create transporter with Gmail SMTP
        // const transporter = nodemailer.createTransport({
        //     service: 'gmail',
        //     auth: {
        //         user: process.env.EMAIL_USER,
        //         pass: process.env.EMAIL_PASS,
        //     },
        // });

        const transporter = nodemailer.createTransport({
            // host: "smtp.gmail.com",
            host: "smtp-relay.brevo.com",
            port: 587,            // ✅ use 587 instead of 465
            secure: false,        // ✅ must be false for 587
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        // Email to site owner
        const mailOptions = {
            from: `"${name}" <${process.env.EMAIL_USER}>`,
            to: 'bhanugaur2004@gmail.com',
            replyTo: email,
            subject: `[Portfolio Contact] ${subject}`,
            html: `
                <div style="font-family: 'Segoe UI', Tahoma, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden;">
                    <div style="background: linear-gradient(135deg, #7c5cfc 0%, #c084fc 50%, #f472b6 100%); padding: 32px; text-align: center;">
                        <h1 style="color: #fff; margin: 0; font-size: 24px;">New Contact Message</h1>
                    </div>
                    <div style="padding: 32px;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-weight: 600; color: #555; width: 100px;">Name</td>
                                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; color: #1a1a2e;">${name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-weight: 600; color: #555;">Email</td>
                                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; color: #1a1a2e;"><a href="mailto:${email}" style="color: #7c5cfc;">${email}</a></td>
                            </tr>
                            <tr>
                                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-weight: 600; color: #555;">Subject</td>
                                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; color: #1a1a2e;">${subject}</td>
                            </tr>
                        </table>
                        <div style="margin-top: 24px;">
                            <h3 style="color: #555; margin-bottom: 8px;">Message</h3>
                            <div style="background: #f8f9fc; padding: 20px; border-radius: 8px; color: #1a1a2e; line-height: 1.6; white-space: pre-wrap;">${message}</div>
                        </div>
                    </div>
                    <div style="background: #f8f9fc; padding: 16px; text-align: center; color: #999; font-size: 12px;">
                        Sent from BlogVerse Portfolio Contact Form
                    </div>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);

        res.status(200).json({
            success: true,
            message: 'Your message has been sent successfully! I will get back to you soon.',
        });
    } catch (error) {
        console.error('Email send error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send message. Please try again later.',
        });
    }
};

module.exports = { sendContactEmail };
