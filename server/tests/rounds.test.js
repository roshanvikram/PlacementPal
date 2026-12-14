import { describe, it, expect } from 'vitest';
import { createAgent, createApp } from './helpers.js';

const roundsUrl = (id) => `/api/v1/applications/${id}/rounds`;

describe('Rounds', () => {
  it('creates a round with Pending result and lists it', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    const res = await agent
      .post(roundsUrl(app.id))
      .send({ type: 'Technical', scheduledAt: '2026-12-20T10:00:00Z', notes: 'DSA' });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      type: 'Technical',
      result: 'Pending',
      application: app.id,
    });

    const list = await agent.get(roundsUrl(app.id));
    expect(list.body.data).toHaveLength(1);
  });

  it('returns 400 for an invalid round type', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    const res = await agent
      .post(roundsUrl(app.id))
      .send({ type: 'Dance', scheduledAt: new Date() });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe('type');
  });

  it('returns 400 when scheduledAt is missing or invalid', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    const res = await agent
      .post(roundsUrl(app.id))
      .send({ type: 'HR', scheduledAt: 'tomorrow-ish' });
    expect(res.status).toBe(400);
  });

  it('updates a round result', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    const round = (
      await agent.post(roundsUrl(app.id)).send({ type: 'HR', scheduledAt: new Date() })
    ).body.data;

    const res = await agent.patch(`/api/v1/rounds/${round.id}`).send({ result: 'Cleared' });
    expect(res.status).toBe(200);
    expect(res.body.data.result).toBe('Cleared');
  });

  it("can't add rounds to, or edit rounds of, another user's application", async () => {
    const { agent: owner } = await createAgent();
    const { agent: other } = await createAgent();
    const app = await createApp(owner);
    const round = (
      await owner.post(roundsUrl(app.id)).send({ type: 'HR', scheduledAt: new Date() })
    ).body.data;

    expect(
      (await other.post(roundsUrl(app.id)).send({ type: 'HR', scheduledAt: new Date() })).status
    ).toBe(404);
    expect(
      (await other.patch(`/api/v1/rounds/${round.id}`).send({ result: 'Cleared' })).status
    ).toBe(404);
    expect((await other.delete(`/api/v1/rounds/${round.id}`)).status).toBe(404);
  });

  it('deletes a round', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    const round = (
      await agent.post(roundsUrl(app.id)).send({ type: 'HR', scheduledAt: new Date() })
    ).body.data;
    expect((await agent.delete(`/api/v1/rounds/${round.id}`)).status).toBe(204);
    expect((await agent.get(roundsUrl(app.id))).body.data).toHaveLength(0);
  });
});
