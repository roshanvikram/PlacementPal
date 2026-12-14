import { describe, it, expect, beforeEach } from 'vitest';
import { createAgent } from './helpers.js';
import { seedCatalogue } from '../src/data/seedCatalogue.js';

beforeEach(async () => {
  await seedCatalogue();
});

const profile = { skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'], cgpa: 8.2, branch: 'CSE', graduationYear: 2027 };

describe('Opportunities', () => {
  it('lists 100+ companies and scores openings for the student', async () => {
    const { agent } = await createAgent();
    await agent.patch('/api/v1/auth/me').send(profile).expect(200);

    const companies = await agent.get('/api/v1/companies').expect(200);
    expect(companies.body.meta.total).toBeGreaterThanOrEqual(100);

    const res = await agent.get('/api/v1/openings?limit=5&sort=match').expect(200);
    expect(res.body.meta.total).toBeGreaterThan(200);
    const top = res.body.data[0];
    expect(top.match).toBeGreaterThanOrEqual(res.body.data[4].match);
    expect(top.matchedSkills.length).toBeGreaterThan(0);
    expect(top.chance).toBeGreaterThan(0);
    expect(top.chance).toBeLessThan(100);
  });

  it('filters by eligibility using CGPA and branch', async () => {
    const { agent } = await createAgent();
    await agent.patch('/api/v1/auth/me').send({ ...profile, branch: 'CIVIL', cgpa: 6.2 }).expect(200);
    const all = await agent.get('/api/v1/openings?limit=60').expect(200);
    const eligible = await agent.get('/api/v1/openings?eligible=true&limit=60').expect(200);
    expect(eligible.body.meta.total).toBeLessThan(all.body.meta.total);
    expect(eligible.body.data.every((o) => o.eligible)).toBe(true);
    const blocked = all.body.data.find((o) => !o.eligible);
    expect(blocked.eligibilityReasons.length).toBeGreaterThan(0);
  });

  it('applies once into the pipeline and refuses a duplicate', async () => {
    const { agent } = await createAgent();
    const [opening] = (await agent.get('/api/v1/openings?limit=1').expect(200)).body.data;

    const applied = await agent.post(`/api/v1/openings/${opening.id}/apply`).expect(201);
    expect(applied.body.data.application).toMatchObject({ company: opening.company, role: opening.role, status: 'Applied' });
    expect(applied.body.data.email).toBe('disabled'); // no mail provider configured in tests

    const again = await agent.post(`/api/v1/openings/${opening.id}/apply`).expect(409);
    expect(again.body.error.code).toBe('ALREADY_APPLIED');

    const detail = await agent.get(`/api/v1/openings/${opening.id}`).expect(200);
    expect(detail.body.data.applicationId).toBe(applied.body.data.application.id);
    expect(detail.body.data.applicants).toBe(1);

    const pipeline = await agent.get('/api/v1/applications').expect(200);
    expect(pipeline.body.data).toHaveLength(1);
  });

  it('saves and unsaves openings per user', async () => {
    const { agent } = await createAgent();
    const { agent: other } = await createAgent();
    const [opening] = (await agent.get('/api/v1/openings?limit=1').expect(200)).body.data;

    await agent.put(`/api/v1/openings/${opening.id}/save`).expect(200);
    expect((await agent.get('/api/v1/openings?saved=true').expect(200)).body.meta.total).toBe(1);
    expect((await other.get('/api/v1/openings?saved=true').expect(200)).body.meta.total).toBe(0);

    await agent.delete(`/api/v1/openings/${opening.id}/save`).expect(200);
    expect((await agent.get('/api/v1/openings?saved=true').expect(200)).body.meta.total).toBe(0);
  });

  it('recommends eligible roles the student has not applied to', async () => {
    const { agent } = await createAgent();
    await agent.patch('/api/v1/auth/me').send(profile).expect(200);
    const rec = await agent.get('/api/v1/openings/recommended').expect(200);
    expect(rec.body.data).toHaveLength(6);
    expect(rec.body.data.every((o) => o.eligible && !o.applicationId)).toBe(true);
  });

  it('returns a company with its openings, and 404s for unknown ones', async () => {
    const { agent } = await createAgent();
    const res = await agent.get('/api/v1/companies/google').expect(200);
    expect(res.body.data.name).toBe('Google');
    expect(res.body.data.openings.length).toBeGreaterThan(0);
    await agent.get('/api/v1/companies/not-a-company').expect(404);
    await agent.get('/api/v1/openings/64b000000000000000000000').expect(404);
  });

  it('requires login', async () => {
    const { request, app } = await import('./helpers.js');
    await request(app).get('/api/v1/openings').expect(401);
  });
});
