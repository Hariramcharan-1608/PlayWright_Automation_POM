import { test, expect } from '@playwright/test';
import { USERS } from './utils/test-data';

/**
 * Extended Mobile Responsive Tests
 * 
 * Covers product detail on mobile, checkout form usability,
 * and landscape orientation testing.
 * 
 * These tests are configured to run on mobile-chrome and mobile-safari
 * projects in playwright.config.ts via testMatch.
 */

test.describe('Mobile - Product Detail Page', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');
  });

  test('should display product detail page correctly on mobile', async ({ page }) => {
    // Click first product name to go to detail
    await page.locator('[data-test="inventory-item-name"]').first().click();
    await page.waitForLoadState('load');
    await expect(page).toHaveURL(/inventory-item/);

    // Verify key elements visible on mobile viewport
    await expect(page.locator('[data-test="inventory-item-name"]')).toBeVisible();
    await expect(page.locator('[data-test="inventory-item-desc"]')).toBeVisible();
    await expect(page.locator('[data-test="inventory-item-price"]')).toBeVisible();
    await expect(page.locator('img.inventory_details_img')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add to cart' })).toBeVisible();
    await expect(page.locator('[data-test="back-to-products"]')).toBeVisible();
  });

  test('should add to cart from product detail on mobile', async ({ page }) => {
    await page.locator('[data-test="inventory-item-name"]').first().click();
    await page.waitForLoadState('load');

    await page.getByRole('button', { name: 'Add to cart' }).click();

    // Verify cart badge appears
    const badge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');
  });
});

test.describe('Mobile - Checkout Form Usability', () => {

  test('should fill checkout form on mobile viewport', async ({ page }) => {
    // Login and add item
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Add item
    await page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Add to cart' }).click();

    // Go to cart
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.waitForLoadState('load');

    // Proceed to checkout
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.waitForLoadState('load');

    // Step 1: Verify all form fields are visible and fillable on mobile
    const firstName = page.getByRole('textbox', { name: 'First Name' });
    const lastName = page.getByRole('textbox', { name: 'Last Name' });
    const zipCode = page.getByRole('textbox', { name: 'Zip/Postal Code' });

    await firstName.scrollIntoViewIfNeeded();
    await expect(firstName).toBeVisible();
    await firstName.fill('Mobile');

    await lastName.scrollIntoViewIfNeeded();
    await expect(lastName).toBeVisible();
    await lastName.fill('Tester');

    await zipCode.scrollIntoViewIfNeeded();
    await expect(zipCode).toBeVisible();
    await zipCode.fill('12345');

    // Continue button should be reachable
    const continueBtn = page.getByRole('button', { name: 'Continue' });
    await continueBtn.scrollIntoViewIfNeeded();
    await continueBtn.click();

    await expect(page).toHaveURL(/checkout-step-two/);
  });

  test('should display checkout overview correctly on mobile', async ({ page }) => {
    // Full flow to checkout overview
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    await page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.waitForLoadState('load');
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.waitForLoadState('load');

    await page.getByRole('textbox', { name: 'First Name' }).fill('Mobile');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('User');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('12345');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.waitForLoadState('load');

    // Verify overview elements on mobile
    await expect(page.locator('[data-test="inventory-item-name"]')).toBeVisible();
    await expect(page.locator('[data-test="subtotal-label"]')).toBeVisible();

    // Finish button should be reachable
    const finishBtn = page.getByRole('button', { name: 'Finish' });
    await finishBtn.scrollIntoViewIfNeeded();
    await expect(finishBtn).toBeVisible();
  });
});

test.describe('Mobile - Landscape Orientation', () => {

  test('should display products correctly in landscape', async ({ page }) => {
    // Set landscape viewport (swap width/height from mobile)
    await page.setViewportSize({ width: 844, height: 390 });

    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Verify products are visible in landscape
    const products = page.locator('[data-test="inventory-item"]');
    await expect(products.first()).toBeVisible();
    const count = await products.count();
    expect(count).toBe(6);

    // Cart link should be accessible
    await expect(page.locator('[data-test="shopping-cart-link"]')).toBeVisible();

    // Menu button should be accessible
    await expect(page.getByRole('button', { name: 'Open Menu' })).toBeVisible();
  });

  test('should complete login in landscape orientation', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });

    await page.goto('/');
    await page.waitForLoadState('load');

    // All login elements should be visible
    await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();

    // Complete login
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');
    await expect(page).toHaveURL(/inventory/);
  });
});
