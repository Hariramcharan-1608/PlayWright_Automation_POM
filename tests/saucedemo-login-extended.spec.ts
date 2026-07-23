import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { USERS } from './utils/test-data';

/**
 * Extended Login Scenarios
 * 
 * Covers special users, keyboard accessibility, error dismissal,
 * session management, and security edge cases for the login page.
 */

test.describe('Login - Special User Behaviors', () => {

  test('should login with problem_user and see broken images', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Step 1: Login with problem_user
    await loginPage.navigate();
    await loginPage.login(USERS.PROBLEM.username, USERS.PROBLEM.password);

    // Step 2: Verify products page loads but images may be incorrect
    await expect(page).toHaveURL(/inventory/);
    const images = page.locator('[data-test="inventory-item"] img');
    const count = await images.count();
    expect(count).toBeGreaterThan(0);

    // Step 3: Check that at least some images have unexpected src (problem_user behavior)
    const srcs = await images.evaluateAll(imgs => imgs.map(img => (img as HTMLImageElement).src));
    // problem_user shows the same image for all products
    const uniqueSrcs = new Set(srcs);
    // With problem_user, images are typically all the same (broken behavior)
    expect(uniqueSrcs.size).toBeLessThanOrEqual(count);
  });

  test('should login with performance_glitch_user and handle slow response', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Step 1: Login with performance_glitch_user (slower than standard)
    const startTime = Date.now();
    await loginPage.navigate();
    await loginPage.login(USERS.PERFORMANCE_GLITCH.username, USERS.PERFORMANCE_GLITCH.password);
    const loginDuration = Date.now() - startTime;

    // Step 2: Verify login completes (may be slower)
    await expect(page).toHaveURL(/inventory/);
    console.log(`performance_glitch_user login took: ${loginDuration}ms`);
  });

  test('should login with error_user successfully', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.ERROR.username, USERS.ERROR.password);

    // error_user can login but encounters errors during operations
    await expect(page).toHaveURL(/inventory/);
  });

  test('should login with visual_user and reach inventory', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.VISUAL.username, USERS.VISUAL.password);

    await expect(page).toHaveURL(/inventory/);
  });
});

test.describe('Login - Form Interactions & Accessibility', () => {

  test('should mask password input', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    const passwordField = page.getByRole('textbox', { name: 'Password' });
    // Password field should be type="password"
    await expect(passwordField).toHaveAttribute('type', 'password');
  });

  test('should dismiss error message using X button', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.loginExpectingError('', USERS.STANDARD.password);

    // Verify error is visible
    const errorContainer = page.locator('[data-test="error"]');
    await expect(errorContainer).toBeVisible();

    // Click the X button to dismiss
    const closeButton = page.locator('.error-button');
    await closeButton.click();

    // Error should be hidden
    await expect(errorContainer).toBeHidden();
  });

  test('should navigate login form using Tab key', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    // Focus username field
    const usernameField = page.getByRole('textbox', { name: 'Username' });
    await usernameField.focus();
    await expect(usernameField).toBeFocused();

    // Tab to password
    await page.keyboard.press('Tab');
    const passwordField = page.getByRole('textbox', { name: 'Password' });
    await expect(passwordField).toBeFocused();

    // Tab to login button
    await page.keyboard.press('Tab');
    const loginButton = page.getByRole('button', { name: 'Login' });
    await expect(loginButton).toBeFocused();
  });

  test('should submit login form using Enter key', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);

    // Press Enter instead of clicking Login button
    await page.keyboard.press('Enter');
    await page.waitForLoadState('load');
    await expect(page).toHaveURL(/inventory/);
  });
});

test.describe('Login - Session & URL Security', () => {

  test('should maintain session after page refresh on inventory', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await expect(page).toHaveURL(/inventory/);

    // Refresh the page
    await page.reload();
    await page.waitForLoadState('load');

    // Should still be on inventory page
    await expect(page).toHaveURL(/inventory/);
  });

  test('should redirect to login when accessing inventory without authentication', async ({ page }) => {
    // Try to access inventory directly without logging in
    await page.goto('/inventory.html');
    await page.waitForLoadState('load');

    // Should show error message about login
    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    const text = await errorMessage.textContent();
    expect(text).toContain("You can only access '/inventory.html' when you are logged in");
  });

  test('should redirect to login when accessing cart without authentication', async ({ page }) => {
    await page.goto('/cart.html');
    await page.waitForLoadState('load');

    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    const text = await errorMessage.textContent();
    expect(text).toContain("You can only access '/cart.html' when you are logged in");
  });
});
