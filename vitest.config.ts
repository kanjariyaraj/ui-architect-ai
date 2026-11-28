import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

const resolvePath = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: '@ui-architect/core', replacement: resolvePath('./packages/core/src/index.ts') },
      {
        find: '@ui-architect/recommendation-engine',
        replacement: resolvePath('./packages/recommendation-engine/src/index.ts'),
      },
      {
        find: '@ui-architect/design-review-ai',
        replacement: resolvePath('./apps/design-review-ai/src/index.ts'),
      },
      {
        find: '@ui-architect/research-agent',
        replacement: resolvePath('./apps/research-agent/src/index.ts'),
      },
    ],
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    testTimeout: 20000,
  },
});
