import { defineConfig, devices } from '@playwright/test'

const PORT = 6006

/**
 * One Playwright config for the whole repo. E2E specs live in
 * `packages/<name>/e2e/*.spec.ts` (per component) and `e2e/*.spec.ts` (repo-wide).
 * They run against Storybook, which is the single place every component is rendered.
 *
 * - If a Storybook is already listening on :6006 (`npm run dev`) it is reused locally.
 * - Otherwise a static Storybook is built and served first.
 * - Set STORYBOOK_PACKAGE=<name> to build/serve only one package's stories.
 */
export default defineConfig({
  testDir: '.',
  testMatch: ['e2e/**/*.spec.ts', 'packages/*/e2e/**/*.spec.ts'],
  testIgnore: ['**/node_modules/**', 'templates/**'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run storybook:build && npm run storybook:serve',
    url: `http://localhost:${PORT}/index.json`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
})
