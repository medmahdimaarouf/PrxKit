import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const setupFile = fileURLToPath(new URL('./vitest.setup.ts', import.meta.url))

/** Shared unit-test config (Vitest + jsdom + Testing Library) for every package. */
export function createTestConfig() {
  return defineConfig({
    plugins: [react()],
    test: {
      environment: 'jsdom',
      setupFiles: [setupFile],
      include: ['src/**/*.test.{ts,tsx}'],
      restoreMocks: true,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.stories.*', 'src/**/*.test.*', 'src/index.ts'],
        reporter: ['text', 'html', 'lcov'],
        thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
      },
    },
  })
}
