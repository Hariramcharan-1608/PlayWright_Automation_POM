import { test, expect } from '@playwright/test';
import { USERS } from './utils/test-data';

test.describe('Mobile Responsive Tests', () => {

  test('login page is responsive on mobile', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    // Verify login elements are visible on mobile viewport
    await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();

    // Verify login works on mobile
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory/);
  });

  test('products page displays correctly on mobile', async ({ page }) => {
    // Login
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Verify products are visible
    const products = page.locator('[data-test="inventory-item"]');
    const count = await products.count();
    expect(count).toBeGreaterThan(0);

    // Verify cart icon is accessible
    await expect(page.locator('[data-test="shopping-cart-link"]')).toBeVisible();

    // Verify hamburger menu works on mobile
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await expect(page.getByRole('link', { name: 'All Items' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Logout' })).toBeVisible();
  });

  test('can complete full purchase flow on mobile', async ({ page }) => {
    // Login
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Add item to cart
    await page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Add to cart' }).click();

    // Go to cart
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/cart/);

    // Checkout
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/checkout-step-one/);

    // Fill shipping info
    await page.getByRole('textbox', { name: 'First Name' }).fill('Mobile');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('User');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('12345');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/checkout-step-two/);

    // Finish order
    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page).toHaveURL(/checkout-complete/);

    // Verify confirmation
    await expect(page.locator('[data-test="complete-header"]'))
      .toHaveText('Thank you for your order!');
  });

  test('burger menu navigation works on mobile', async ({ page }) => {
    // Login
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Open sidebar menu
    await page.getByRole('button', { name: 'Open Menu' }).click();

    // Navigate to About page
    await expect(page.getByRole('link', { name: 'About' })).toBeVisible();

    // Close menu
    await page.getByRole('button', { name: 'Close Menu' }).click();

    // Verify products still visible
    await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();
  });
});
