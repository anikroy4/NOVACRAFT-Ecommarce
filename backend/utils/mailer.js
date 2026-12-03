import nodemailer from 'nodemailer';

let cachedTransporter = null;
let transporterMode = 'uninitialized';
let recentMailLog = [];

function recordMail(entry) {
  recentMailLog.unshift({ ...entry, sentAt: new Date().toISOString() });
  if (recentMailLog.length > 20) {
    recentMailLog = recentMailLog.slice(0, 20);
  }
}

export function getMailerStatus() {
  return {
    mode: transporterMode,
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    from: process.env.MAIL_FROM || 'NovaCart Store <no-reply@novacart.dev>',
    recentEmails: recentMailLog.slice(0, 8),
  };
}

async function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  // 1. Use real SMTP when credentials are provided
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    transporterMode = 'smtp';
    return cachedTransporter;
  }

  // 2. In test mode, use fast local JSON transport (no external network required)
  if (process.env.NODE_ENV === 'test') {
    cachedTransporter = nodemailer.createTransport({ jsonTransport: true });
    transporterMode = 'json-test';
    return cachedTransporter;
  }

  // 3. In development without SMTP credentials, try Ethereal test account and gracefully fall back to JSON transport
  try {
    const testAccount = await nodemailer.createTestAccount();
    cachedTransporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    transporterMode = 'ethereal';
    console.log(`[Mailer] Using Ethereal dev inbox (${testAccount.user}). Configure SMTP_USER/SMTP_PASS for real email.`);
    return cachedTransporter;
  } catch {
    cachedTransporter = nodemailer.createTransport({ jsonTransport: true });
    transporterMode = 'json-dev';
    console.log('[Mailer] Offline/dev fallback active (JSON transport). Configure SMTP_USER/SMTP_PASS for real email.');
    return cachedTransporter;
  }
}

function wrapEmailLayout(title, bodyHtml) {
  return `
  <!doctype html>
  <html lang="en">
    <body style="margin:0;padding:24px;background:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
        <tr>
          <td style="background:#0f172a;padding:22px 28px;color:#ffffff;">
            <strong style="font-size:18px;letter-spacing:-0.02em;">NovaCart</strong>
            <span style="display:block;font-size:12px;color:#94a3b8;margin-top:4px;">MERN Commerce Platform</span>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <h1 style="margin:0 0 14px;font-size:20px;line-height:1.3;color:#0f172a;">${title}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px;background:#f8fafc;border-top:1px solid #e5e7eb;font-size:12px;color:#64748b;">
            Sent securely via Nodemailer · NovaCart E-Commerce
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

export async function sendMail({ to, subject, html, text }) {
  const transporter = await getTransporter();
  const from = process.env.MAIL_FROM || 'NovaCart Store <no-reply@novacart.dev>';
  const info = await transporter.sendMail({ from, to, subject, html, text });
  const previewUrl = nodemailer.getTestMessageUrl(info) || null;

  recordMail({
    to,
    subject,
    mode: transporterMode,
    messageId: info.messageId,
    previewUrl,
  });

  if (previewUrl) {
    console.log(`[Mailer] Email sent to ${to} | Preview: ${previewUrl}`);
  } else if (process.env.NODE_ENV !== 'test') {
    console.log(`[Mailer] Email sent to ${to} (${transporterMode}) | Subject: ${subject}`);
  }

  return { messageId: info.messageId, previewUrl, mode: transporterMode };
}

export async function sendVerificationEmail(user, rawToken) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const verifyUrl = `${clientUrl}/verify-email/${rawToken}`;

  const html = wrapEmailLayout(
    `Welcome to NovaCart, ${user.name}!`,
    `
      <p style="margin:0 0 14px;line-height:1.6;color:#334155;">
        Thanks for creating your account. Please verify your email address to activate full storefront and order notifications.
      </p>
      <p style="margin:22px 0;">
        <a href="${verifyUrl}" style="display:inline-block;padding:12px 22px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">
          Verify Email Address
        </a>
      </p>
      <p style="margin:0;font-size:13px;color:#64748b;">
        Or copy this link into your browser:<br />
        <span style="word-break:break-all;color:#1e293b;">${verifyUrl}</span>
      </p>
    `
  );

  return sendMail({
    to: user.email,
    subject: 'Verify your NovaCart email address',
    text: `Welcome ${user.name}! Verify your email here: ${verifyUrl}`,
    html,
  });
}

export async function sendWelcomeEmail(user) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const html = wrapEmailLayout(
    `You're all set, ${user.name}!`,
    `
      <p style="margin:0 0 14px;line-height:1.6;color:#334155;">
        Your NovaCart account was connected via Google OAuth and is ready to use.
      </p>
      <p style="margin:22px 0;">
        <a href="${clientUrl}/products" style="display:inline-block;padding:12px 22px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">
          Browse Products
        </a>
      </p>
    `
  );

  return sendMail({
    to: user.email,
    subject: 'Welcome to NovaCart',
    text: `Welcome ${user.name}! Explore NovaCart at ${clientUrl}/products`,
    html,
  });
}

export async function sendPasswordResetEmail(user, rawToken) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

  const html = wrapEmailLayout(
    'Reset your password',
    `
      <p style="margin:0 0 14px;line-height:1.6;color:#334155;">
        We received a request to reset the password for <strong>${user.email}</strong>. This link expires in 1 hour.
      </p>
      <p style="margin:22px 0;">
        <a href="${resetUrl}" style="display:inline-block;padding:12px 22px;background:#dc2626;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">
          Reset Password
        </a>
      </p>
      <p style="margin:0;font-size:13px;color:#64748b;">
        If you did not request a password reset, you can safely ignore this email.
      </p>
    `
  );

  return sendMail({
    to: user.email,
    subject: 'NovaCart Password Reset Request',
    text: `Reset your NovaCart password using this link (expires in 1 hour): ${resetUrl}`,
    html,
  });
}

export async function sendOrderConfirmationEmail(user, order) {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">${item.name} × ${item.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">$${(
          item.price * item.quantity
        ).toFixed(2)}</td>
      </tr>`
    )
    .join('');

  const html = wrapEmailLayout(
    `Order Confirmed · ${order.orderNumber}`,
    `
      <p style="margin:0 0 16px;line-height:1.6;color:#334155;">
        Hi ${user.name}, thank you for shopping with NovaCart! We are preparing your order.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;margin-bottom:16px;">
        ${rows}
        <tr>
          <td style="padding:10px 0 4px;color:#64748b;">Subtotal</td>
          <td style="padding:10px 0 4px;text-align:right;">$${order.subtotal.toFixed(2)}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#64748b;">Shipping &amp; Tax</td>
          <td style="padding:4px 0;text-align:right;">$${(order.shippingCost + order.tax).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="padding:10px 0 0;font-weight:700;font-size:16px;">Total Paid</td>
          <td style="padding:10px 0 0;text-align:right;font-weight:700;font-size:16px;color:#2563eb;">$${order.total.toFixed(
            2
          )}</td>
        </tr>
      </table>
      <p style="margin:0;font-size:13px;color:#64748b;">
        Shipping to: ${order.shippingAddress.fullName}, ${order.shippingAddress.street}, ${order.shippingAddress.city} ${
      order.shippingAddress.postalCode
    }, ${order.shippingAddress.country}
      </p>
    `
  );

  return sendMail({
    to: user.email,
    subject: `Order Confirmed (${order.orderNumber}) — NovaCart`,
    text: `Order ${order.orderNumber} confirmed! Total: $${order.total.toFixed(2)}`,
    html,
  });
}

export async function sendOrderStatusEmail(user, order) {
  const html = wrapEmailLayout(
    `Order ${order.orderNumber} is now ${order.status}`,
    `
      <p style="margin:0 0 14px;line-height:1.6;color:#334155;">
        Hi ${user.name}, the status of your order <strong>${order.orderNumber}</strong> has been updated to
        <strong>${order.status}</strong>.
      </p>
      <p style="margin:0;font-size:13px;color:#64748b;">
        Order Total: $${order.total.toFixed(2)} · Items: ${order.items.reduce((sum, i) => sum + i.quantity, 0)}
      </p>
    `
  );

  return sendMail({
    to: user.email,
    subject: `Order ${order.orderNumber} Update: ${order.status}`,
    text: `Your order ${order.orderNumber} status is now ${order.status}.`,
    html,
  });
}
