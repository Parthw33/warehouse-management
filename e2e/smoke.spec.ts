import { test, expect } from '@playwright/test';

test.describe('public smoke', () => {
  test('landing page shows product name', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('WarehousePro').first()).toBeVisible();
  });

  test('auth page loads sign-in tab', async ({ page }) => {
    await page.goto('/auth');
    await expect(page.getByRole('tab', { name: /sign in/i })).toBeVisible();
    await expect(page.getByLabel('Email Address')).toBeVisible();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  });
});
