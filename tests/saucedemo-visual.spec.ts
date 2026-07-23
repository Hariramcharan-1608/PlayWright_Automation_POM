import { test, expect } from '@playwright/test';
import { USERS } from './utils/test-data';

test.describe('Visual Regression Tests', () => {

  test('login page looks correct', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Full page screenshot comparison
    await expect(page).toHaveScreenshot('login-page.png', {
      maxDiffPixels: 100,
      fullPage: true,
    });
  });

  test('products page looks correct', async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('networkidle');

    // Full page screenshot of products
    await expect(page).toHaveScreenshot('products-page.png', {
      maxDiffPixels: 200,
      fullPage: true,
    });
  });

  test('product card component looks correct', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('networkidle');

    // Screenshot a specific product card element
    const firstProduct = page.locator('[data-test="inventory-item"]').first();
    await expect(firstProduct).toHaveScreenshot('product-card.png', {
      maxDiffPixels: 50,
    });
  });

  test('cart page looks correct', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Add an item and go to cart
    await page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('cart-page.png', {
      maxDiffPixels: 100,
      fullPage: true,
    });
  });
});
