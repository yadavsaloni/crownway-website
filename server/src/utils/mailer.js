const nodemailer = require('nodemailer');

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendMailSafe({ to, subject, html, text }) {
  if (!to) return { sent: false, mode: 'no-recipient' };

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[MAIL DEV PREVIEW] To: ${to} | Subject: ${subject}\n${text}`);
    return { sent: true, mode: 'dev-preview' };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
      html,
    });
    return { sent: true, mode: 'smtp' };
  } catch (err) {
    console.error('[MAIL ERROR]', err.message);
    return { sent: false, mode: 'error', error: err.message };
  }
}

module.exports = { sendMailSafe, isSmtpConfigured };
