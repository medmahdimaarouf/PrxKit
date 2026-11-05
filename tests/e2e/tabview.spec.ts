import { test, expect } from '@playwright/test';

test('TabView switches panels when a tab is selected', async ({ page }) => {
  await page.goto('/iframe.html?id=components-navigation-tab-view--default&viewMode=story');
  await expect(page.getByRole('tabpanel')).toHaveText('Overview content');
  await page.getByRole('tab', { name: 'Activity' }).click();
  await expect(page.getByRole('tabpanel')).toHaveText('Recent activity');
  await expect(page.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true');
});
