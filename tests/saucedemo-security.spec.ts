import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { USERS } from './utils/test-data';
import { SidebarMenu } from './utils/pages/SidebarMenu';

/**
 * Security Tests (Basic)
 * 
 * Validates input handling, session management, and
 * unauthorized access prevention.
 */

test.describe('Security - Input Handling', () => {

  test('should handle SQL injection attempt in username without server error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.loginExpectingError("' OR '1'='1", 'secret_sauce');

    // Should show normal login error, not a server error or crash
    const error = await loginPage.getErrorMessage();
    expect(error).toContain('do not match');

    // Page should still be functional
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('should handle XSS attempt in username field', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.loginExpectingError('<script>alert("xss")</script>', 'password');

    // Should show normal error, script should not execute
    const error = await loginPage.getErrorMessage();
    expect(error).toContain('do not match');

    // Verify no alert dialog appeared (would have been caught by dialog handler)
    let alertTriggered = false;
    page.on('dialog', () => { alertTriggered = true; });

    // Small wait to ensure no async script execution
    await page.waitForTimeout(500);
    expect(alertTriggered).toBe(false);
  });

  test('should handle XSS attempt in checkout fields', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    // Add item and go to checkout
    await page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.waitForLoadState('load');
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.waitForLoadState('load');

    // Fill with XSS payloads
    const xssPayload = '<img src=x onerror=alert(1)>';
    await page.getByRole('textbox', { name: 'First Name' }).fill(xssPayload);
    await page.getByRole('textbox', { name: 'Last Name' }).fill(xssPayload);
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('12345');

    // Monitor for dialogs (XSS execution)
    let alertTriggered = false;
    page.on('dialog', async (dialog) => {
      alertTriggered = true;
      await dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Continue' }).click();
    await page.waitForLoadState('load');

    // XSS should not execute
    expect(alertTriggered).toBe(false);
  });
});

test.describe('Security - Session Management', () => {

  test('should not persist session after logout', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const sidebar = new SidebarMenu(page);

    // Login
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await expect(page).toHaveURL(/inventory/);

    // Logout
    await sidebar.open();
    await sidebar.clickLogout();

    // Verify cookies/session cleared by trying to access protected page
    await page.goto('/inventory.html');
    await page.waitForLoadState('load');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
  });

  test('should not access cart page without authentication', async ({ page }) => {
    await page.goto('/cart.html');
    await page.waitForLoadState('load');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const text = await error.textContent();
    expect(text).toContain("You can only access '/cart.html' when you are logged in");
  });

  test('should not access checkout page without authentication', async ({ page }) => {
    await page.goto('/checkout-step-one.html');
    await page.waitForLoadState('load');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const text = await error.textContent();
    expect(text).toContain('when you are logged in');
  });

  test('should not access checkout overview without authentication', async ({ page }) => {
    await page.goto('/checkout-step-two.html');
    await page.waitForLoadState('load');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const text = await error.textContent();
    expect(text).toContain('when you are logged in');
  });
});
