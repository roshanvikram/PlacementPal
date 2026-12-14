import { describe, it, expect } from 'vitest';
import { Round } from '../src/models/Round.js';
import { createAgent, createApp } from './helpers.js';

const BASE = '/api/v1/applications';

describe('Applications', () => {
  it('creates an application (201) with default status and history', async () => {
    const { agent, user } = await createAgent();
    const res = await agent.post(BASE).send({ company: 'Google', role: 'SDE Intern', ctc: 12 });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ company: 'Google', status: 'Applied', user: user.id });
    expect(res.body.data.statusHistory).toHaveLength(1);
    expect(res.body.data.appliedOn).toBeTruthy();
  });

  it('returns 400 when company is missing', async () => {
    const { agent } = await createAgent();
    const res = await agent.post(BASE).send({ role: 'SDE' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe('company');
  });

  it('rejects unknown fields such as user (no mass assignment)', async () => {
    const { agent } = await createAgent();
    const res = await agent.post(BASE).send({ company: 'A', role: 'B', user: '0'.repeat(24) });
    expect(res.status).toBe(400);
  });

  it('lists with filters, search and pagination meta', async () => {
    const { agent } = await createAgent();
    await createApp(agent, { company: 'Google', status: 'Interview' });
    await createApp(agent, { company: 'Goldman Sachs', status: 'Applied' });
    await createApp(agent, { company: 'Amazon', status: 'Interview' });
    await createApp(agent, { company: 'Gojek', status: 'Rejected' });

    const res = await agent.get(
      `${BASE}?q=go&status=Interview,Applied&sort=company&limit=1&page=2`
    );
    expect(res.status).toBe(200);
    expect(res.body.meta).toEqual({ page: 2, limit: 1, total: 2, totalPages: 2 });
    expect(res.body.data[0].company).toBe('Google');
  });

  it('treats regex characters in search literally', async () => {
    const { agent } = await createAgent();
    await createApp(agent, { company: 'C++ Labs' });
    await createApp(agent, { company: 'Cxx' });
    const res = await agent.get(`${BASE}?q=${encodeURIComponent('C++')}`);
    expect(res.body.data.map((a) => a.company)).toEqual(['C++ Labs']);
  });

  it('rejects a sort field outside the whitelist', async () => {
    const { agent } = await createAgent();
    expect((await agent.get(`${BASE}?sort=-user`)).status).toBe(400);
  });

  it("returns 404 for another user's application (read, update, delete)", async () => {
    const { agent: owner } = await createAgent();
    const { agent: other } = await createAgent();
    const app = await createApp(owner);

    expect((await other.get(`${BASE}/${app.id}`)).status).toBe(404);
    expect((await other.patch(`${BASE}/${app.id}`).send({ role: 'x' })).status).toBe(404);
    expect((await other.delete(`${BASE}/${app.id}`)).status).toBe(404);
    expect((await other.get(BASE)).body.meta.total).toBe(0);
  });

  it('returns 400 for an invalid id', async () => {
    const { agent } = await createAgent();
    const res = await agent.get(`${BASE}/not-an-id`);
    expect(res.status).toBe(400);
  });

  it('records status changes in statusHistory', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    await agent.patch(`${BASE}/${app.id}/status`).send({ status: 'OA' });
    const res = await agent.patch(`${BASE}/${app.id}/status`).send({ status: 'Interview' });

    expect(res.status).toBe(200);
    expect(res.body.data.statusHistory.map((h) => h.status)).toEqual([
      'Applied',
      'OA',
      'Interview',
    ]);

    // Same status again must not add a duplicate entry
    const again = await agent.patch(`${BASE}/${app.id}/status`).send({ status: 'Interview' });
    expect(again.body.data.statusHistory).toHaveLength(3);
  });

  it('records status changes made through the general PATCH too', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    const res = await agent.patch(`${BASE}/${app.id}`).send({ status: 'Offer', notes: 'yay' });
    expect(res.body.data.statusHistory.map((h) => h.status)).toEqual(['Applied', 'Offer']);
  });

  it('returns 400 for an invalid status value', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    const res = await agent.patch(`${BASE}/${app.id}/status`).send({ status: 'Hired' });
    expect(res.status).toBe(400);
  });

  it('deletes an application and cascades its rounds', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    await agent.post(`${BASE}/${app.id}/rounds`).send({ type: 'HR', scheduledAt: new Date() });
    await agent.post(`${BASE}/${app.id}/rounds`).send({ type: 'Coding', scheduledAt: new Date() });
    expect(await Round.countDocuments({ application: app.id })).toBe(2);

    const res = await agent.delete(`${BASE}/${app.id}`);
    expect(res.status).toBe(204);
    expect(await Round.countDocuments({ application: app.id })).toBe(0);
    expect((await agent.get(`${BASE}/${app.id}`)).status).toBe(404);
  });

  it('requires authentication', async () => {
    const { request, app } = await import('./helpers.js');
    expect((await request(app).get(BASE)).status).toBe(401);
  });
});

describe('Applications — review fixes', () => {
  it('rejects javascript: and other non-http job links', async () => {
    const { agent } = await createAgent();
    const res = await agent
      .post('/api/v1/applications')
      .send({ company: 'X', role: 'Y', jobLink: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe('jobLink');
  });

  it('sets appliedOn when an app leaves the wishlist, and not before', async () => {
    const { agent } = await createAgent();
    const wish = await createApp(agent, { status: 'Wishlist' });
    expect(wish.appliedOn).toBeUndefined();
    const moved = await agent
      .patch(`/api/v1/applications/${wish.id}/status`)
      .send({ status: 'Applied' });
    expect(moved.body.data.appliedOn).toBeTruthy();
  });

  it('lets an edit clear optional fields with null', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent, { ctc: 10, deadline: new Date() });
    const res = await agent
      .patch(`/api/v1/applications/${app.id}`)
      .send({ ctc: null, deadline: null });
    expect(res.status).toBe(200);
    expect(res.body.data.ctc).toBeNull();
    expect(res.body.data.deadline).toBeNull();
  });
});
