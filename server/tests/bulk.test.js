import { describe, it, expect } from 'vitest';
import { Round } from '../src/models/Round.js';
import { createAgent, createApp } from './helpers.js';

const BASE = '/api/v1/applications';
const DAY = 24 * 60 * 60 * 1000;

describe('Bulk actions', () => {
  it('changes status for many apps and records history for each', async () => {
    const { agent } = await createAgent();
    const a = await createApp(agent);
    const b = await createApp(agent);
    const res = await agent
      .post(`${BASE}/bulk`)
      .send({ ids: [a.id, b.id], action: 'status', status: 'Rejected' });
    expect(res.body.data.affected).toBe(2);
    const got = (await agent.get(`${BASE}/${a.id}`)).body.data;
    expect(got.statusHistory.map((h) => h.status)).toEqual(['Applied', 'Rejected']);
  });

  it("deletes only the caller's apps and cascades rounds", async () => {
    const { agent } = await createAgent();
    const { agent: other } = await createAgent();
    const mine = await createApp(agent);
    const theirs = await createApp(other);
    await agent.post(`${BASE}/${mine.id}/rounds`).send({ type: 'HR', scheduledAt: new Date() });

    const res = await agent
      .post(`${BASE}/bulk`)
      .send({ ids: [mine.id, theirs.id], action: 'delete' });
    expect(res.body.data.affected).toBe(1);
    expect(await Round.countDocuments({ application: mine.id })).toBe(0);
    expect((await other.get(`${BASE}/${theirs.id}`)).status).toBe(200);
  });

  it('requires a status for the status action', async () => {
    const { agent } = await createAgent();
    const a = await createApp(agent);
    expect((await agent.post(`${BASE}/bulk`).send({ ids: [a.id], action: 'status' })).status).toBe(
      400
    );
  });
});

describe('CSV import / export', () => {
  it('imports valid rows and reports invalid ones by row number', async () => {
    const { agent } = await createAgent();
    const res = await agent.post(`${BASE}/import`).send({
      items: [
        { company: 'Google', role: 'SDE', status: 'OA', ctc: '25' },
        { role: 'Missing company' },
        { company: 'Meta', role: 'SWE', type: 'Full-time' },
      ],
    });
    expect(res.status).toBe(201);
    expect(res.body.data.imported).toBe(2);
    expect(res.body.data.errors).toEqual([{ row: 2, issues: ['company: Required'] }]);
  });

  it('exports CSV and neutralises spreadsheet formulas', async () => {
    const { agent } = await createAgent();
    await createApp(agent, { company: '=HYPERLINK("http://evil")', role: 'SDE, "Backend"' });
    const res = await agent.get(`${BASE}/export`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toMatch(/attachment; filename="placementpal-/);
    expect(res.text).toContain(`"'=HYPERLINK(""http://evil"")"`);
    expect(res.text).toContain('"SDE, ""Backend"""');
  });
});

describe('Calendar rounds range', () => {
  it('returns rounds in range with the application attached', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent, { company: 'Stripe' });
    await agent
      .post(`${BASE}/${app.id}/rounds`)
      .send({ type: 'HR', scheduledAt: new Date(Date.now() + DAY) });
    await agent
      .post(`${BASE}/${app.id}/rounds`)
      .send({ type: 'Coding', scheduledAt: new Date(Date.now() + 60 * DAY) });
    const from = new Date().toISOString();
    const to = new Date(Date.now() + 30 * DAY).toISOString();
    const res = await agent.get(`/api/v1/rounds?from=${from}&to=${to}`);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].application.company).toBe('Stripe');
  });

  it('rejects ranges over 100 days', async () => {
    const { agent } = await createAgent();
    expect((await agent.get('/api/v1/rounds?from=2026-01-01&to=2026-12-31')).status).toBe(400);
  });
});

describe('Goals and notifications', () => {
  it('computes weekly progress and streak', async () => {
    const { agent } = await createAgent();
    await agent.patch('/api/v1/auth/me').send({ weeklyGoal: 2 });
    await createApp(agent);
    await createApp(agent);
    const { data } = (await agent.get('/api/v1/stats/goals?tz=Asia/Kolkata')).body;
    expect(data).toMatchObject({
      weeklyGoal: 2,
      thisWeek: 2,
      remaining: 0,
      progress: 100,
      streak: 1,
    });
    expect(data.weeks).toHaveLength(12);
  });

  it('lists deadlines, upcoming rounds, pending results and overdue tasks', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent, {
      company: 'CRED',
      deadline: new Date(Date.now() + 10 * 60 * 60 * 1000),
    });
    await agent
      .post(`${BASE}/${app.id}/rounds`)
      .send({ type: 'HR', scheduledAt: new Date(Date.now() + 2 * 60 * 60 * 1000) });
    await agent
      .post(`${BASE}/${app.id}/rounds`)
      .send({ type: 'Coding', scheduledAt: new Date(Date.now() - DAY) });
    await agent
      .post('/api/v1/tasks')
      .send({ title: 'Old task', dueDate: new Date(Date.now() - DAY) });

    const { data } = (await agent.get('/api/v1/stats/notifications')).body;
    expect(data.map((n) => n.kind).sort()).toEqual(['deadline', 'result', 'round', 'task']);
    expect(data[0].severity).toBe('high');
  });
});
