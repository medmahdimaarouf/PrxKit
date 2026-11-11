import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// `a11y.manual` stops Storybook's a11y addon from running axe on its own, so it cannot
// collide with the explicit axe scans below ("Axe is already running").
const story = (id: string) =>
  `/iframe.html?id=components-button--${id}&viewMode=story&globals=a11y.manual:!true`

test.describe('Button', () => {
  test('renders the primary story', async ({ page }) => {
    await page.goto(story('primary'))
    const button = page.getByRole('button', { name: 'Save changes' })
    await expect(button).toBeVisible()
    await expect(button).toHaveAttribute('data-variant', 'primary')
    await expect(button).toHaveAttribute('type', 'button')
  })

  for (const variant of ['secondary', 'ghost', 'danger'] as const) {
    test(`renders the ${variant} variant`, async ({ page }) => {
      await page.goto(story(variant))
      await expect(page.getByRole('button')).toHaveAttribute('data-variant', variant)
    })
  }

  test('small is shorter than large', async ({ page }) => {
    await page.goto(story('small'))
    const small = await page.getByRole('button').boundingBox()
    await page.goto(story('large'))
    const large = await page.getByRole('button').boundingBox()
    expect(small!.height).toBeLessThan(large!.height)
  })

  test('responds to mouse clicks', async ({ page }) => {
    await page.goto(story('interactive'))
    const button = page.getByRole('button', { name: /^Clicked/ })
    await expect(button).toHaveText('Clicked 0 times')
    await button.click()
    await expect(button).toHaveText('Clicked 1 time')
  })

  test('responds to keyboard (Tab, Enter, Space) and shows a focus ring', async ({ page }) => {
    await page.goto(story('interactive'))
    const button = page.getByRole('button', { name: /^Clicked/ })
    await expect(button).toBeVisible() // the story must be rendered before using the keyboard
    await page.keyboard.press('Tab')
    await expect(button).toBeFocused()
    await expect(button).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    await expect(button).toHaveText('Clicked 2 times')
  })

  test('loading is busy and cannot be clicked', async ({ page }) => {
    await page.goto(story('loading'))
    const button = page.getByRole('button', { name: 'Saving' })
    await expect(button).toBeDisabled()
    await expect(button).toHaveAttribute('aria-busy', 'true')
  })

  test('disabled cannot be focused with the keyboard', async ({ page }) => {
    await page.goto(story('disabled'))
    const button = page.getByRole('button', { name: 'Save changes' })
    await expect(button).toBeDisabled()
    await page.keyboard.press('Tab')
    await expect(button).not.toBeFocused()
  })

  test('full width fills its container', async ({ page }) => {
    await page.goto(story('full-width'))
    const button = page.getByRole('button')
    const viewport = page.viewportSize()!
    const box = await button.boundingBox()
    expect(box!.width).toBeGreaterThan(viewport.width * 0.9)
  })

  for (const id of [
    'primary',
    'secondary',
    'ghost',
    'danger',
    'small',
    'large',
    'loading',
    'disabled',
    'with-icons',
  ]) {
    test(`has no accessibility violations: ${id}`, async ({ page }) => {
      await page.goto(story(id))
      await page.getByRole('button').waitFor()
      const results = await new AxeBuilder({ page }).include('#storybook-root').analyze()
      expect(results.violations).toEqual([])
    })
  }
})
