import { readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'

type Entry = { id: string; type: 'story' | 'docs'; importPath: string; title: string }

const only = process.env.STORYBOOK_PACKAGE
const packageDirs = only
  ? [only]
  : readdirSync('packages', { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)

async function loadEntries(request: APIRequestContext) {
  const response = await request.get('/index.json')
  expect(response.ok()).toBe(true)
  const { entries } = (await response.json()) as { entries: Record<string, Entry> }
  return Object.values(entries)
}

test.describe('Storybook (entire repo)', () => {
  test('the Storybook UI loads', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Storybook/)
    await expect(page.getByRole('navigation').first()).toBeVisible()
  })

  test('every package has a docs page and at least one story', async ({ request }) => {
    const entries = await loadEntries(request)
    for (const dir of packageDirs) {
      const own = entries.filter((e) => e.importPath.includes(`/packages/${dir}/`))
      expect(
        own.some((e) => e.type === 'docs'),
        `${dir} has a docs page`,
      ).toBe(true)
      expect(
        own.some((e) => e.type === 'story'),
        `${dir} has a story`,
      ).toBe(true)
    }
  })

  test('every story and docs page renders without errors', async ({ page, request }) => {
    test.setTimeout(180_000)
    const entries = await loadEntries(request)
    expect(entries.length).toBeGreaterThan(0)

    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console.error: ${message.text()}`)
    })

    for (const entry of entries) {
      problems.length = 0
      await page.goto(`/iframe.html?id=${entry.id}&viewMode=${entry.type}`)
      if (entry.type === 'story') {
        await expect(page.locator('#storybook-root > *').first(), entry.id).toBeAttached()
      } else {
        await expect(page.locator('#storybook-docs'), entry.id).toBeVisible()
      }
      await expect(page.locator('body'), entry.id).not.toHaveClass(/sb-show-errordisplay/)
      expect(problems, `errors in ${entry.id}`).toEqual([])
    }
  })
})
