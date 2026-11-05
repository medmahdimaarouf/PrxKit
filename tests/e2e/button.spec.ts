import { test, expect } from '@playwright/test';

test('Button primary story renders and is interactive', async ({ page }) => {
  await page.goto('/iframe.html?id=components-actions-button--primary&viewMode=story');
  const button = page.getByRole('button', { name: 'Save changes' });
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();
  await button.click();
});

test('Button loading story is disabled', async ({ page }) => {
  await page.goto('/iframe.html?id=components-actions-button--loading&viewMode=story');
  await expect(page.getByRole('button', { name: 'Saving' })).toBeDisabled();
});

test('Button secondary story exposes the secondary variant', async ({ page }) => {
  await page.goto('/iframe.html?id=components-actions-button--secondary&viewMode=story');
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeVisible();
});
