import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['server/src/tests/**/*.test'],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
