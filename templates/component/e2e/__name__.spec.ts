import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// `a11y.manual` stops Storybook's a11y addon from running axe on its own, so it cannot
// collide with the explicit axe scans below ("Axe is already running").
const story = (id: string) =>
  `/iframe.html?id=components-{{storyId}}--${id}&viewMode=story&globals=a11y.manual:!true`

test.describe('{{Name}}', () => {
  test('renders the default story', async ({ page }) => {
    await page.goto(story('default'))
    await expect(page.locator('.pxt-{{name}}')).toBeVisible()
  })

  test('has no accessibility violations', async ({ page }) => {
    await page.goto(story('default'))
    await page.locator('.pxt-{{name}}').waitFor()
    const results = await new AxeBuilder({ page }).include('#storybook-root').analyze()
    expect(results.violations).toEqual([])
  })
})
