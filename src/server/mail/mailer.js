import nodemailer from 'nodemailer';
import { AppError } from '@/server/http/errors';

function getTransporter() {
  if (globalThis.__nexaMailer) return globalThis.__nexaMailer;

  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_APP_PASSWORD?.replace(/\s+/g, '');

  if (!user || !pass) {
    throw new AppError('Email service not configured (missing SMTP_USER or SMTP_APP_PASSWORD)', 503);
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure,
    auth: { user, pass },
  });

  if (process.env.NODE_ENV !== 'production') {
    globalThis.__nexaMailer = transporter;
  }

  return transporter;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendMail({ to, subject, html, text }) {
  const transporter = getTransporter();
  const fromName = process.env.MAIL_FROM_NAME || 'Nexa Signature CRM';
  const fromEmail = process.env.SMTP_USER.trim();

  return transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject,
    text,
    html,
  });
}

export async function sendOtpEmail({ to, name, code, purpose = 'verification' }) {
  const purposeLabel = purpose.replace(/_/g, ' ');
  const safeName = escapeHtml(name || 'there');

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f4f5;padding:24px;">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;padding:28px;">
      <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#4f46e5;">
        Nexa Signature CRM
      </p>
      <h2 style="margin:0 0 12px;font-size:20px;color:#09090b;">Your verification code</h2>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#52525b;">
        Hi ${safeName}, use this 6-digit OTP to complete your <strong>${escapeHtml(purposeLabel)}</strong>.
        It expires in 10 minutes.
      </p>
      <div style="background:#f4f4f5;border-radius:10px;padding:16px;text-align:center;margin-bottom:20px;">
        <span style="font-family:monospace;font-size:30px;font-weight:800;letter-spacing:0.3em;color:#09090b;">
          ${escapeHtml(code)}
        </span>
      </div>
      <p style="margin:0;font-size:12px;color:#71717a;">
        If you did not request this code, you can safely ignore this email.
      </p>
    </div>
  </div>`;

  return sendMail({
    to,
    subject: `${code} is your Nexa CRM verification code`,
    text: `Your Nexa Signature CRM verification code is ${code}. It expires in 10 minutes.`,
    html,
  });
}

export async function sendPaymentReceiptEmail({
  to,
  name,
  planName,
  amount,
  txnid,
  mihpayid,
  paidAt,
}) {
  const safeName = escapeHtml(name || 'Customer');
  const formattedAmount = Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f4f5;padding:24px;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;padding:28px;">
      <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#059669;">
        Payment Confirmed
      </p>
      <h2 style="margin:0 0 10px;font-size:20px;color:#09090b;">Welcome to ${escapeHtml(planName)}</h2>
      <p style="margin:0 0 20px;font-size:14px;color:#52525b;">
        Hi ${safeName}, your PayU payment has been verified and your workspace plan is now active.
      </p>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;margin-bottom:20px;">
        <tr>
          <td style="padding:8px 0;color:#71717a;border-bottom:1px solid #f4f4f5;">Plan</td>
          <td style="padding:8px 0;text-align:right;font-weight:600;color:#09090b;border-bottom:1px solid #f4f4f5;">${escapeHtml(planName)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#71717a;border-bottom:1px solid #f4f4f5;">Amount Paid</td>
          <td style="padding:8px 0;text-align:right;font-weight:600;color:#09090b;border-bottom:1px solid #f4f4f5;">₹${formattedAmount}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#71717a;border-bottom:1px solid #f4f4f5;">Transaction ID</td>
          <td style="padding:8px 0;text-align:right;font-family:monospace;color:#09090b;border-bottom:1px solid #f4f4f5;">${escapeHtml(txnid)}</td>
        </tr>
        ${
          mihpayid
            ? `<tr>
          <td style="padding:8px 0;color:#71717a;border-bottom:1px solid #f4f4f5;">PayU Reference</td>
          <td style="padding:8px 0;text-align:right;font-family:monospace;color:#09090b;border-bottom:1px solid #f4f4f5;">${escapeHtml(mihpayid)}</td>
        </tr>`
            : ''
        }
        <tr>
          <td style="padding:8px 0;color:#71717a;">Date</td>
          <td style="padding:8px 0;text-align:right;color:#09090b;">${escapeHtml(paidAt)}</td>
        </tr>
      </table>
      <p style="margin:0;font-size:12px;color:#71717a;">Thank you for using Nexa Signature CRM.</p>
    </div>
  </div>`;

  return sendMail({
    to,
    subject: `Payment Receipt: ${planName} (₹${formattedAmount})`,
    text: `Payment confirmed for ${planName}. Amount: INR ${formattedAmount}. Transaction ID: ${txnid}.`,
    html,
  });
}