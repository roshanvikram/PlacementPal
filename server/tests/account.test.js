import { describe, it, expect } from 'vitest';
import { User } from '../src/models/User.js';
import { Application } from '../src/models/Application.js';
import { Task } from '../src/models/Task.js';
import { app, request, createAgent, createApp } from './helpers.js';

const AUTH = '/api/v1/auth';

describe('Forgot / reset password', () => {
  it('answers the same way for known and unknown emails', async () => {
    const { user } = await createAgent();
    const known = await request(app).post(`${AUTH}/forgot-password`).send({ email: user.email });
    const unknown = await request(app)
      .post(`${AUTH}/forgot-password`)
      .send({ email: 'nobody@example.com' });
    expect(known.status).toBe(200);
    expect(unknown.status).toBe(200);
    expect(known.body.data.message).toBe(unknown.body.data.message);
    expect(unknown.body.data.devResetUrl).toBeUndefined();
  });

  it('stores only a hash of the token and resets the password with it', async () => {
    const { user } = await createAgent({ password: 'OldPassw0rd' });
    const res = await request(app).post(`${AUTH}/forgot-password`).send({ email: user.email });
    const token = new URL(res.body.data.devResetUrl).searchParams.get('token');

    const stored = await User.findById(user.id).select('+resetTokenHash');
    expect(stored.resetTokenHash).toBeTruthy();
    expect(stored.resetTokenHash).not.toBe(token);

    const reset = await request(app)
      .post(`${AUTH}/reset-password`)
      .send({ token, password: 'NewPassw0rd' });
    expect(reset.status).toBe(200);

    const oldLogin = await request(app)
      .post(`${AUTH}/login`)
      .send({ email: user.email, password: 'OldPassw0rd' });
    const newLogin = await request(app)
      .post(`${AUTH}/login`)
      .send({ email: user.email, password: 'NewPassw0rd' });
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);

    // A token works only once
    const again = await request(app)
      .post(`${AUTH}/reset-password`)
      .send({ token, password: 'Another1pass' });
    expect(again.status).toBe(400);
  });

  it('rejects an expired token', async () => {
    const { user } = await createAgent();
    const res = await request(app).post(`${AUTH}/forgot-password`).send({ email: user.email });
    const token = new URL(res.body.data.devResetUrl).searchParams.get('token');
    await User.updateOne({ _id: user.id }, { resetTokenExpires: new Date(Date.now() - 1000) });
    const reset = await request(app)
      .post(`${AUTH}/reset-password`)
      .send({ token, password: 'NewPassw0rd' });
    expect(reset.status).toBe(400);
  });
});

describe('Change password', () => {
  it('requires the current password', async () => {
    const { agent } = await createAgent();
    const res = await agent
      .patch(`${AUTH}/password`)
      .send({ currentPassword: 'wrong12345', newPassword: 'Brandnew1' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe('currentPassword');
  });

  it('keeps this session but signs out older sessions', async () => {
    const { agent, user } = await createAgent({ password: 'Passw0rd!' });
    // A second device logged in before the change
    const other = request.agent(app);
    await other.post(`${AUTH}/login`).send({ email: user.email, password: 'Passw0rd!' });
    await new Promise((r) => setTimeout(r, 1100)); // JWT iat has 1-second resolution

    const res = await agent
      .patch(`${AUTH}/password`)
      .send({ currentPassword: 'Passw0rd!', newPassword: 'Brandnew1' });
    expect(res.status).toBe(200);
    expect((await agent.get(`${AUTH}/me`)).status).toBe(200);
    expect((await other.get(`${AUTH}/me`)).status).toBe(401);
  });
});

describe('Delete account', () => {
  it('needs the password, then removes the user and all their data', async () => {
    const { agent, user } = await createAgent({ password: 'Passw0rd!' });
    await createApp(agent);
    await agent.post('/api/v1/tasks').send({ title: 'Revise OS' });

    expect((await agent.delete(`${AUTH}/me`).send({ password: 'nope' })).status).toBe(400);

    const res = await agent.delete(`${AUTH}/me`).send({ password: 'Passw0rd!' });
    expect(res.status).toBe(204);
    expect(await User.countDocuments({ _id: user.id })).toBe(0);
    expect(await Application.countDocuments({ user: user.id })).toBe(0);
    expect(await Task.countDocuments({ user: user.id })).toBe(0);
    expect((await agent.get(`${AUTH}/me`)).status).toBe(401);
  });
});

describe('Weekly goal', () => {
  it('can be updated within 1–50', async () => {
    const { agent } = await createAgent();
    expect(
      (await agent.patch(`${AUTH}/me`).send({ weeklyGoal: 8 })).body.data.user.weeklyGoal
    ).toBe(8);
    expect((await agent.patch(`${AUTH}/me`).send({ weeklyGoal: 0 })).status).toBe(400);
  });
});
