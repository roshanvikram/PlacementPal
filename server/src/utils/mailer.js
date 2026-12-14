import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

/**
 * Sends email through Resend's HTTP API (https://resend.com/docs/api-reference/emails/send-email).
 * No SDK needed: one POST with the API key. Built as a factory so tests can pass a fake fetch.
 */
export function createMailer({ apiKey, from, fetchImpl = globalThis.fetch } = {}) {
  const enabled = Boolean(apiKey);

  async function send({ to, subject, html, text }) {
    if (!enabled) return { skipped: true };
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Email provider responded ${res.status}: ${body.slice(0, 200)}`);
    }
    return res.json();
  }

  return { enabled, send };
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function passwordResetEmail({ name, url }) {
  const safeName = escapeHtml(name || 'there');
  const safeUrl = escapeHtml(url);
  return {
    subject: 'Reset your PlacementPal password',
    text: `Hi ${name || 'there'},\n\nUse this link to choose a new password. It works once and expires in 30 minutes:\n${url}\n\nIf you didn't ask for this, you can ignore this email.`,
    html: `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:480px;margin:auto;padding:24px;color:#0f172a">
  <h2 style="margin:0 0 12px">Reset your password</h2>
  <p>Hi ${safeName},</p>
  <p>Use the button below to choose a new password. The link works once and expires in 30 minutes.</p>
  <p style="margin:24px 0"><a href="${safeUrl}" style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Reset password</a></p>
  <p style="color:#64748b;font-size:13px">If you didn't ask for this, you can ignore this email — your password won't change.</p>
</div>`,
  };
}

/** SMTP transport (e.g. Gmail with an app password): delivers to any address without a verified domain. */
export function createSmtpMailer({ url, from }) {
  const transport = nodemailer.createTransport(url, { connectionTimeout: 8000, socketTimeout: 8000 });
  return {
    enabled: true,
    send: ({ to, subject, html, text }) => transport.sendMail({ from, to, subject, html, text }),
  };
}

export const mailer = env.SMTP_URL
  ? createSmtpMailer({ url: env.SMTP_URL, from: env.EMAIL_FROM })
  : createMailer({ apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM });

export function applicationConfirmationEmail({ name, company, role, location, deadline, appUrl }) {
  const e = escapeHtml;
  const when = deadline ? new Date(deadline).toDateString() : null;
  return {
    subject: `Application sent: ${role} at ${company}`,
    text: `Hi ${name || 'there'},\n\nYou applied for ${role} at ${company}${location ? ` (${location})` : ''}. It is now in your PlacementPal pipeline as "Applied".\n${when ? `Application deadline: ${when}\n` : ''}\nTrack it here: ${appUrl}\n\nGood luck!\nPlacementPal`,
    html: `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:520px;margin:auto;padding:24px;color:#0f172a">
  <p style="margin:0 0 8px;color:#16a34a;font-weight:600">✓ Application sent</p>
  <h2 style="margin:0 0 12px">${e(role)} at ${e(company)}</h2>
  <p>Hi ${e(name || 'there')}, you applied for this role${location ? ` in ${e(location)}` : ''}. It is now in your pipeline with the status <b>Applied</b>.</p>
  ${when ? `<p style="color:#64748b">Deadline: ${e(when)}</p>` : ''}
  <p style="margin:24px 0"><a href="${e(appUrl)}" style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Track your application</a></p>
  <p style="color:#64748b;font-size:13px">Next: prepare for the online assessment and add the rounds as you hear back. You can turn these emails off in Settings.</p>
</div>`,
  };
}
