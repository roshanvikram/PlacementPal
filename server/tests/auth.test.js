import { describe, it, expect } from 'vitest';
import { app, request, createAgent } from './helpers.js';

const register = (body) => request(app).post('/api/v1/auth/register').send(body);
const valid = { name: 'Roshan', email: 'roshan@example.com', password: 'Passw0rd!' };

describe('Auth', () => {
  it('registers a user, sets an httpOnly cookie and hides the hash', async () => {
    const res = await register(valid);
    expect(res.status).toBe(201);
    expect(res.body.data.user).toMatchObject({ name: 'Roshan', email: 'roshan@example.com' });
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie'][0]).toMatch(/pp_token=.+HttpOnly/);
  });

  it('returns 409 for a duplicate email (case-insensitive)', async () => {
    await register(valid);
    const res = await register({ ...valid, email: 'ROSHAN@example.com' });
    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      success: false,
      error: { code: 'CONFLICT', message: 'Email is already registered' },
    });
  });

  it('returns 400 with field details for an invalid email', async () => {
    const res = await register({ ...valid, email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toContainEqual({
      path: 'email',
      message: 'Enter a valid email',
    });
  });

  it('logs in with correct credentials', async () => {
    await register(valid);
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: valid.email, password: valid.password });
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'][0]).toMatch(/pp_token=/);
  });

  it('returns 401 with a generic message for a wrong password or unknown email', async () => {
    await register(valid);
    const wrongPw = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: valid.email, password: 'nope12345' });
    const unknown = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ghost@example.com', password: 'nope12345' });
    expect(wrongPw.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrongPw.body.error.message).toBe('Invalid email or password');
    expect(unknown.body.error.message).toBe(wrongPw.body.error.message);
  });

  it('returns 401 for /me without a cookie or with a forged token', async () => {
    expect((await request(app).get('/api/v1/auth/me')).status).toBe(401);
    const forged = await request(app).get('/api/v1/auth/me').set('Cookie', 'pp_token=abc.def.ghi');
    expect(forged.status).toBe(401);
  });

  it('returns the current user from /me and clears the cookie on logout', async () => {
    const { agent, user } = await createAgent();
    const me = await agent.get('/api/v1/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.user.id).toBe(user.id);

    const out = await agent.post('/api/v1/auth/logout');
    expect(out.status).toBe(204);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(401);
  });
});
