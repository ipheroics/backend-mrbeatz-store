import nodemailer from 'nodemailer';

export function buildTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

export async function sendOrderEmail({ to, subject, html, attachments = [] }) {
  const transporter = buildTransport();
  await transporter.sendMail({
    from: `${process.env.FROM_NAME || 'Beat Store'} <${process.env.FROM_EMAIL}>`,
    to, subject, html, attachments
  });
}
