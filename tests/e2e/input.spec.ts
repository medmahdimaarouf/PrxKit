import { test, expect } from '@playwright/test';

test('Input story renders an accessible labeled field', async ({ page }) => {
  await page.goto('/iframe.html?id=components-forms-input--default&viewMode=story');
  const input = page.getByRole('textbox', { name: 'Email' });
  await expect(input).toBeVisible();
  await input.fill('developer@proxtractor.dev');
  await expect(input).toHaveValue('developer@proxtractor.dev');
});

test('Input error story displays validation feedback', async ({ page }) => {
  await page.goto('/iframe.html?id=components-forms-input--with-error&viewMode=story');
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Email' })).toHaveAttribute('aria-invalid', 'true');
});
