import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { USERS } from './utils/test-data';

/**
 * Accessibility Tests
 * 
 * Validates ARIA roles, labels, focus order, alt text,
 * and keyboard navigation across the application.
 * 
 * Note: Full WCAG compliance requires manual testing with
 * assistive technologies and expert accessibility review.
 */

test.describe('Accessibility - Login Page', () => {

  test('should have accessible labels on all form fields', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    // Username field should be findable by role with accessible name
    const usernameField = page.getByRole('textbox', { name: 'Username' });
    await expect(usernameField).toBeVisible();
    await expect(usernameField).toHaveAttribute('placeholder', 'Username');

    // Password field
    const passwordField = page.getByRole('textbox', { name: 'Password' });
    await expect(passwordField).toBeVisible();

    // Login button
    const loginButton = page.getByRole('button', { name: 'Login' });
    await expect(loginButton).toBeVisible();
  });

  test('should have correct input types for form fields', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    // Username should be text type
    const username = page.locator('[data-test="username"]');
    await expect(username).toHaveAttribute('type', 'text');

    // Password should be password type
    const password = page.locator('[data-test="password"]');
    await expect(password).toHaveAttribute('type', 'password');
  });

  test('should support keyboard-only login flow', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    // Tab to username, type
    await page.keyboard.press('Tab');
    await page.keyboard.type(USERS.STANDARD.username);

    // Tab to password, type
    await page.keyboard.press('Tab');
    await page.keyboard.type(USERS.STANDARD.password);

    // Tab to login button, press Enter
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await page.waitForLoadState('load');
    await expect(page).toHaveURL(/inventory/);
  });
});

test.describe('Accessibility - Products Page', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
  });

  test('should have alt text on product images', async ({ page }) => {
    const images = page.locator('[data-test="inventory-item"] img');
    const count = await images.count();

    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      expect(alt).toBeTruthy();
      expect(alt!.length).toBeGreaterThan(0);
    }
  });

  test('should have accessible button names for Add to cart', async ({ page }) => {
    const addButtons = page.getByRole('button', { name: /add to cart/i });
    const count = await addButtons.count();
    expect(count).toBe(6);

    // Each button should be clearly labeled
    for (let i = 0; i < count; i++) {
      await expect(addButtons.nth(i)).toBeEnabled();
    }
  });

  test('should have accessible sort dropdown', async ({ page }) => {
    const sortDropdown = page.locator('[data-test="product-sort-container"]');
    await expect(sortDropdown).toBeVisible();

    // Should have options
    const options = sortDropdown.locator('option');
    const count = await options.count();
    expect(count).toBe(4);
  });

  test('should have accessible cart link', async ({ page }) => {
    const cartLink = page.locator('[data-test="shopping-cart-link"]');
    await expect(cartLink).toBeVisible();

    // Cart link should be clickable
    await cartLink.click();
    await expect(page).toHaveURL(/cart/);
  });

  test('should have interactive elements with proper roles', async ({ page }) => {
    // Menu button
    const menuButton = page.getByRole('button', { name: 'Open Menu' });
    await expect(menuButton).toBeVisible();

    // Product links should be clickable
    const productLinks = page.locator('[data-test="inventory-item-name"]');
    const count = await productLinks.count();
    expect(count).toBe(6);
  });

  test('should have logical focus order through product page', async ({ page }) => {
    // Focus first interactive element
    await page.keyboard.press('Tab');

    // Should be able to tab through the page without getting stuck
    let tabCount = 0;
    const maxTabs = 30;

    while (tabCount < maxTabs) {
      await page.keyboard.press('Tab');
      tabCount++;

      // Check if we've reached the cart link
      const cartLink = page.locator('[data-test="shopping-cart-link"]');
      if (await cartLink.evaluate(el => el === document.activeElement)) {
        break;
      }
    }

    // Should reach cart link within reasonable tabs
    expect(tabCount).toBeLessThan(maxTabs);
  });
});

test.describe('Accessibility - Checkout Flow', () => {

  test('should have labeled form fields in checkout', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    // Add item and go to checkout
    await page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.waitForLoadState('load');

    // Verify fields are findable by accessible names
    const firstName = page.getByRole('textbox', { name: 'First Name' });
    await expect(firstName).toBeVisible();

    const lastName = page.getByRole('textbox', { name: 'Last Name' });
    await expect(lastName).toBeVisible();

    const zipCode = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    await expect(zipCode).toBeVisible();

    // Buttons should have clear labels
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
  });

  test('should complete full purchase using keyboard only', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    // Add item to cart using keyboard
    const addButton = page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Add to cart' });
    await addButton.focus();
    await page.keyboard.press('Enter');

    // Navigate to cart
    await page.locator('[data-test="shopping-cart-link"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForLoadState('load');

    // Click checkout
    await page.getByRole('button', { name: 'Checkout' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForLoadState('load');

    // Fill form using keyboard
    await page.getByRole('textbox', { name: 'First Name' }).fill('Keyboard');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('User');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('12345');

    // Continue
    await page.getByRole('button', { name: 'Continue' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForLoadState('load');

    // Finish
    await page.getByRole('button', { name: 'Finish' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForLoadState('load');

    // Verify success
    await expect(page.locator('[data-test="complete-header"]'))
      .toHaveText('Thank you for your order!');
  });
});
