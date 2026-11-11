// Removes build and test artefacts from the current working directory.
import { rmSync } from 'node:fs'

for (const dir of [
  'dist',
  'coverage',
  '.turbo',
  'storybook-static',
  'playwright-report',
  'test-results',
]) {
  rmSync(dir, { recursive: true, force: true })
}
