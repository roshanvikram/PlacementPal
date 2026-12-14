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

export const mailer = createMailer({ apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM });
