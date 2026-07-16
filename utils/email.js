const nodemailer = require('nodemailer');

/**
 * Sends a notification email when a new message is submitted on the portfolio contact form.
 * Handles missing configuration gracefully without throwing errors.
 * 
 * @param {string} name - Name of the sender
 * @param {string} email - Email address of the sender
 * @param {string} subject - Message subject
 * @param {string} message - Message body content
 * @returns {Promise<boolean>} Resolves to true if sent, false otherwise
 */
const sendContactEmail = async (name, email, subject, message) => {
  try {
    // If SMTP details are not configured, log a warning and return (failsafe)
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn('⚠️ SMTP credentials not found in environment variables. Skipping email notification.');
      return false;
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for 587
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const recipient = process.env.CONTACT_EMAIL || 'sumitverma73150@gmail.com';

    const mailOptions = {
      from: `"${name}" <${process.env.EMAIL_USER}>`, // Gmail overrides from address with auth user
      to: recipient,
      replyTo: email,
      subject: `Portfolio Contact Form: ${subject}`,
      text: `You have received a new message from your portfolio contact form.

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
          <div style="background: linear-gradient(135deg, #6366f1, #4f46e5); color: white; padding: 24px; text-align: center;">
            <h2 style="margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px;">New Portfolio Inquiry</h2>
          </div>
          <div style="padding: 24px; background-color: #ffffff; color: #333333;">
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; width: 120px; color: #4b5563;">Sender Name:</td>
                <td style="padding: 8px 0; color: #1f2937;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Email Address:</td>
                <td style="padding: 8px 0; color: #1f2937;"><a href="mailto:${email}" style="color: #4f46e5; text-decoration: none;">${email}</a></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Subject:</td>
                <td style="padding: 8px 0; color: #1f2937; font-style: italic;">${subject}</td>
              </tr>
            </table>
            <div style="border-top: 1px solid #f3f4f6; padding-top: 20px; margin-top: 20px;">
              <h4 style="margin: 0 0 10px 0; color: #4b5563;">Message Content:</h4>
              <div style="background-color: #f9fafb; border-left: 4px solid #4f46e5; padding: 16px; border-radius: 4px; white-space: pre-wrap; font-size: 15px; color: #374151; line-height: 1.6;">${message}</div>
            </div>
          </div>
          <div style="background-color: #f3f4f6; text-align: center; padding: 16px; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb;">
            Sent from Sumit Verma's Professional Portfolio
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✉️ Email successfully sent: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending contact email via SMTP:', error);
    return false;
  }
};

module.exports = { sendContactEmail };
