import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['emitted/backend/src/**/*.spec.ts'],
  },
});
