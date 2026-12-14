import { describe, expect, it, vi } from 'vitest';
import { createMailer, passwordResetEmail } from '../src/utils/mailer.js';

describe('mailer', () => {
  it('does nothing without an API key', async () => {
    const fetchImpl = vi.fn();
    const mailer = createMailer({ fetchImpl });
    expect(mailer.enabled).toBe(false);
    expect(await mailer.send({ to: 'a@b.co', subject: 's', text: 't' })).toEqual({ skipped: true });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('posts to Resend with the key and message', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'em_1' }) });
    const mailer = createMailer({ apiKey: 're_test', from: 'PP <hi@pp.dev>', fetchImpl });
    const out = await mailer.send({ to: 'a@b.co', subject: 'Hi', html: '<p>x</p>', text: 'x' });

    expect(out).toEqual({ id: 'em_1' });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers.Authorization).toBe('Bearer re_test');
    expect(JSON.parse(init.body)).toEqual({ from: 'PP <hi@pp.dev>', to: ['a@b.co'], subject: 'Hi', html: '<p>x</p>', text: 'x' });
  });

  it('throws on a provider error', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 403, text: async () => 'domain not verified' });
    const mailer = createMailer({ apiKey: 're_test', from: 'x', fetchImpl });
    await expect(mailer.send({ to: 'a@b.co', subject: 's', text: 't' })).rejects.toThrow(/403/);
  });

  it('escapes the name and link in the HTML body', () => {
    const { html, text } = passwordResetEmail({ name: '<script>x</script>', url: 'https://pp.dev/reset-password?token=abc&x="1"' });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('token=abc&amp;x=&quot;1&quot;');
    expect(text).toContain('https://pp.dev/reset-password?token=abc');
  });
});
