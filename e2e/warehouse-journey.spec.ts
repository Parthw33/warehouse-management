import { test, expect } from '@playwright/test';

const e2eEmail = process.env.E2E_USER_EMAIL;
const e2ePassword = process.env.E2E_USER_PASSWORD;

test.describe('credentials user journey', () => {
  test.beforeEach(() => {
    test.skip(
      !e2eEmail || !e2ePassword,
      'Set E2E_USER_EMAIL and E2E_USER_PASSWORD (verified user with dashboard access).'
    );
  });

  test('login then open inward and outward', async ({ page }) => {
    test.setTimeout(120_000);
    if (!e2eEmail || !e2ePassword) {
      throw new Error('E2E_USER_EMAIL and E2E_USER_PASSWORD must be set');
    }
    const email = e2eEmail;
    const password = e2ePassword;

    // `load` waits for styles/scripts; login tab is default — no tab click (avoids pre-hydration flakes).
    await page.goto('/auth', { waitUntil: 'load' });

    // PWA install card (see PWAInstallPrompt.jsx) — first button is the icon dismiss, not "Install Now".
    const pwaBar = page.locator('.fixed.bottom-4.right-4');
    if (await pwaBar.isVisible().catch(() => false)) {
      await pwaBar.locator('button').first().click().catch(() => {});
    }

    // Stable ids from LoginForm / PasswordInput (not dependent on English labels).
    await page.locator('#email').waitFor({ state: 'visible', timeout: 60_000 });
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    await page.locator('form').getByRole('button', { name: /^sign in$/i }).click();

    await page.waitForURL(/\/dashboard/, { timeout: 90_000 });

    await page.goto('/inward');
    await expect(page).toHaveURL(/\/inward/);

    await page.goto('/outward');
    await expect(page).toHaveURL(/\/outward/);
  });
});
