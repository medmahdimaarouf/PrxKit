import { defineConfig } from 'vitest/config'

/** Repo-level tests (conventions + integration). Components have their own config. */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 30_000,
    server: { deps: { inline: [/@proxtractor\//] } },
  },
})
