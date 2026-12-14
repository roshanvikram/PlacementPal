import { describe, it, expect } from 'vitest';
import { createAgent, createApp } from './helpers.js';

describe('Tasks', () => {
  it('creates, completes and lists tasks with the linked application', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent, { company: 'Google' });
    const created = await agent
      .post('/api/v1/tasks')
      .send({ title: 'Revise OS', application: app.id, dueDate: '2026-12-20' });
    expect(created.status).toBe(201);
    expect(created.body.data.application.company).toBe('Google');

    const done = await agent.patch(`/api/v1/tasks/${created.body.data.id}`).send({ done: true });
    expect(done.body.data.completedAt).toBeTruthy();

    const open = await agent.get('/api/v1/tasks?done=false');
    expect(open.body.data).toHaveLength(0);
  });

  it("rejects linking another user's application", async () => {
    const { agent: owner } = await createAgent();
    const { agent: other } = await createAgent();
    const app = await createApp(owner);
    const res = await other.post('/api/v1/tasks').send({ title: 'x', application: app.id });
    expect(res.status).toBe(400);
  });

  it("returns 404 for another user's task", async () => {
    const { agent: owner } = await createAgent();
    const { agent: other } = await createAgent();
    const task = (await owner.post('/api/v1/tasks').send({ title: 'mine' })).body.data;
    expect((await other.patch(`/api/v1/tasks/${task.id}`).send({ done: true })).status).toBe(404);
    expect((await other.delete(`/api/v1/tasks/${task.id}`)).status).toBe(404);
  });

  it('unlinks tasks when their application is deleted', async () => {
    const { agent } = await createAgent();
    const app = await createApp(agent);
    await agent.post('/api/v1/tasks').send({ title: 'Prep', application: app.id });
    await agent.delete(`/api/v1/applications/${app.id}`);
    const tasks = (await agent.get('/api/v1/tasks')).body.data;
    expect(tasks).toHaveLength(1);
    expect(tasks[0].application).toBeNull();
  });
});

describe('Contacts', () => {
  it('validates email and LinkedIn URL, and searches by name/company', async () => {
    const { agent } = await createAgent();
    expect((await agent.post('/api/v1/contacts').send({ name: 'A', email: 'bad' })).status).toBe(
      400
    );
    expect(
      (await agent.post('/api/v1/contacts').send({ name: 'A', linkedin: 'javascript:alert(1)' }))
        .status
    ).toBe(400);

    await agent
      .post('/api/v1/contacts')
      .send({ name: 'Priya', company: 'Atlassian', relation: 'Referrer' });
    await agent
      .post('/api/v1/contacts')
      .send({ name: 'Rahul', company: 'Google', relation: 'Recruiter' });
    const res = await agent.get('/api/v1/contacts?q=atlas');
    expect(res.body.data.map((c) => c.name)).toEqual(['Priya']);
    expect((await agent.get('/api/v1/contacts?relation=Recruiter')).body.data).toHaveLength(1);
  });
});

describe('Question bank', () => {
  it('filters by topic and status', async () => {
    const { agent } = await createAgent();
    await agent
      .post('/api/v1/questions')
      .send({ question: 'Reverse a linked list', topic: 'DSA', difficulty: 'Easy' });
    await agent
      .post('/api/v1/questions')
      .send({ question: 'Design a URL shortener', topic: 'System Design', status: 'Practiced' });
    expect((await agent.get('/api/v1/questions?topic=DSA')).body.data).toHaveLength(1);
    expect((await agent.get('/api/v1/questions?status=Practiced')).body.data[0].topic).toBe(
      'System Design'
    );
    expect(
      (await agent.post('/api/v1/questions').send({ question: 'x', topic: 'Cooking' })).status
    ).toBe(400);
  });
});

describe('Documents', () => {
  it('keeps only one primary document per kind', async () => {
    const { agent } = await createAgent();
    const v1 = (
      await agent
        .post('/api/v1/documents')
        .send({ title: 'Resume v1', url: 'https://drive.google.com/a', isPrimary: true })
    ).body.data;
    const v2 = (
      await agent
        .post('/api/v1/documents')
        .send({ title: 'Resume v2', url: 'https://drive.google.com/b', isPrimary: true })
    ).body.data;
    const docs = (await agent.get('/api/v1/documents')).body.data;
    expect(docs.find((d) => d.id === v2.id).isPrimary).toBe(true);
    expect(docs.find((d) => d.id === v1.id).isPrimary).toBe(false);
  });

  it('requires an http(s) URL', async () => {
    const { agent } = await createAgent();
    expect(
      (await agent.post('/api/v1/documents').send({ title: 'x', url: 'file:///etc/passwd' })).status
    ).toBe(400);
  });
});
