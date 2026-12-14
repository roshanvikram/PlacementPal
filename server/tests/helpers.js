import request from 'supertest';
import app from '../src/app.js';

let counter = 0;

// Registers a fresh user and returns a supertest agent that keeps the auth cookie.
export async function createAgent(overrides = {}) {
  const agent = request.agent(app);
  counter += 1;
  const user = {
    name: 'Test User',
    email: `user${counter}@example.com`,
    password: 'Passw0rd!',
    ...overrides,
  };
  const res = await agent.post('/api/v1/auth/register').send(user);
  if (res.status !== 201) throw new Error(`register failed: ${JSON.stringify(res.body)}`);
  return { agent, user: res.body.data.user };
}

export const createApp = (agent, body = {}) =>
  agent
    .post('/api/v1/applications')
    .send({ company: 'Acme', role: 'SDE', ...body })
    .then((res) => res.body.data);

export { app, request };
