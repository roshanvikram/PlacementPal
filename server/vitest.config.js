import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    fileParallelism: false, // one in-memory Mongo at a time keeps CI memory low
    testTimeout: 20000,
    hookTimeout: 60000,
    coverage: { provider: 'v8', include: ['src/**'], exclude: ['src/server.js'] },
  },
});
