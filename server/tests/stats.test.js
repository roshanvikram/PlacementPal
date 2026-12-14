import { describe, it, expect } from 'vitest';
import { createAgent, createApp } from './helpers.js';

const DAY = 24 * 60 * 60 * 1000;

describe('Stats', () => {
  it('returns zeros (not NaN) when the user has no data', async () => {
    const { agent } = await createAgent();
    const res = await agent.get('/api/v1/stats/overview');
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      total: 0,
      responseRate: 0,
      offerRate: 0,
      roundsCleared: 0,
      roundsTotal: 0,
      funnel: { applied: 0, oa: 0, interview: 0, offer: 0 },
    });
    expect(Object.values(res.body.data.byStatus).every((n) => n === 0)).toBe(true);

    const activity = await agent.get('/api/v1/stats/activity');
    expect(activity.body.data).toHaveLength(8);
    expect(activity.body.data.every((w) => w.count === 0)).toBe(true);

    expect((await agent.get('/api/v1/stats/upcoming')).body.data).toEqual([]);
  });

  it('computes correct counts and rates for a seeded dataset', async () => {
    const { agent } = await createAgent();
    // 1 Wishlist, 2 Applied, 1 OA, 1 Interview, 1 Offer, 1 Rejected → 6 submitted, 3 responses + 1 rejected
    await createApp(agent, { status: 'Wishlist' });
    await createApp(agent, { status: 'Applied' });
    await createApp(agent, { status: 'Applied' });
    await createApp(agent, { status: 'OA' });
    const interview = await createApp(agent, { status: 'Interview' });
    await createApp(agent, { status: 'Rejected' });
    const offer = await createApp(agent, { status: 'OA' });
    await agent.patch(`/api/v1/applications/${offer.id}/status`).send({ status: 'Interview' });
    await agent.patch(`/api/v1/applications/${offer.id}/status`).send({ status: 'Offer' });

    const round = (
      await agent
        .post(`/api/v1/applications/${interview.id}/rounds`)
        .send({ type: 'Coding', scheduledAt: new Date(Date.now() + DAY) })
    ).body.data;
    await agent.patch(`/api/v1/rounds/${round.id}`).send({ result: 'Cleared' });
    await agent
      .post(`/api/v1/applications/${interview.id}/rounds`)
      .send({ type: 'HR', scheduledAt: new Date(Date.now() - DAY) });

    // Another user's data must not leak into these numbers
    const { agent: other } = await createAgent();
    await createApp(other, { status: 'Offer' });

    const { data } = (await agent.get('/api/v1/stats/overview')).body;
    expect(data.total).toBe(7);
    expect(data.byStatus).toMatchObject({
      Wishlist: 1,
      Applied: 2,
      OA: 1,
      Interview: 1,
      Offer: 1,
      Rejected: 1,
    });
    // submitted = 6; responses = OA + Interview + Offer + Rejected = 4 → 66.7%
    expect(data.responseRate).toBe(66.7);
    expect(data.offerRate).toBe(16.7);
    expect(data.roundsTotal).toBe(2);
    expect(data.roundsCleared).toBe(1);
    expect(data.roundsNext7Days).toBe(1);
    expect(data.funnel).toEqual({ applied: 6, oa: 3, interview: 2, offer: 1 });

    const activity = (await agent.get('/api/v1/stats/activity?tz=Asia/Kolkata')).body.data;
    expect(activity.at(-1).count).toBe(6); // wishlist is excluded
  });

  it('lists deadlines and rounds in the next 7 days, sorted by date', async () => {
    const { agent } = await createAgent();
    const soon = await createApp(agent, {
      company: 'Soon',
      deadline: new Date(Date.now() + 2 * DAY),
    });
    await createApp(agent, { company: 'Later', deadline: new Date(Date.now() + 10 * DAY) });
    await createApp(agent, {
      company: 'Closed',
      status: 'Rejected',
      deadline: new Date(Date.now() + DAY),
    });
    await agent
      .post(`/api/v1/applications/${soon.id}/rounds`)
      .send({ type: 'HR', scheduledAt: new Date(Date.now() + DAY) });

    const { data } = (await agent.get('/api/v1/stats/upcoming')).body;
    expect(data.map((i) => [i.kind, i.company])).toEqual([
      ['round', 'Soon'],
      ['deadline', 'Soon'],
    ]);
  });

  it('rejects an unknown time zone', async () => {
    const { agent } = await createAgent();
    expect((await agent.get('/api/v1/stats/activity?tz=Mars/Base')).status).toBe(400);
  });
});
