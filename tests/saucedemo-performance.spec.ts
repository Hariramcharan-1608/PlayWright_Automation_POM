import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { USERS } from './utils/test-data';

/**
 * Performance & Timing Tests
 * 
 * Validates page load times, performance_glitch_user delays,
 * and basic memory leak detection through repeated navigation.
 */

test.describe('Performance - Page Load Times', () => {

  test('should load login page within 3 seconds', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('load');
    const loadTime = Date.now() - startTime;

    console.log(`Login page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(3000);

    // Verify page loaded correctly
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('should load products page within 3 seconds after login', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    // Measure time from login click to products page loaded
    const startTime = Date.now();
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');
    await expect(page).toHaveURL(/inventory/);
    const loadTime = Date.now() - startTime;

    console.log(`Products page load time after login: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(3000);
  });

  test('should load cart page within 2 seconds', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.addProductToCart('Sauce Labs Backpack');

    const startTime = Date.now();
    await productsPage.goToCart();
    const loadTime = Date.now() - startTime;

    console.log(`Cart page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(2000);
  });
});

test.describe('Performance - Performance Glitch User', () => {

  test('should measure login delay for performance_glitch_user vs standard_user', async ({ page }) => {
    // Measure standard_user login
    await page.goto('/');
    await page.waitForLoadState('load');

    let startTime = Date.now();
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');
    const standardTime = Date.now() - startTime;

    // Logout
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByRole('link', { name: 'Logout' }).click();
    await page.waitForLoadState('load');

    // Measure performance_glitch_user login
    startTime = Date.now();
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.PERFORMANCE_GLITCH.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.PERFORMANCE_GLITCH.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');
    const glitchTime = Date.now() - startTime;

    console.log(`Standard user login: ${standardTime}ms`);
    console.log(`Performance glitch user login: ${glitchTime}ms`);
    console.log(`Difference: ${glitchTime - standardTime}ms`);

    // Performance glitch user should be noticeably slower
    expect(glitchTime).toBeGreaterThan(standardTime);
  });

  test('should handle performance_glitch_user add to cart operation', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.PERFORMANCE_GLITCH.username, USERS.PERFORMANCE_GLITCH.password);

    // Measure add to cart time
    const startTime = Date.now();
    await page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Add to cart' }).click();

    // Wait for button state change
    await expect(page.locator('[data-test="inventory-item"]').first()
      .getByRole('button', { name: 'Remove' })).toBeVisible();
    const addTime = Date.now() - startTime;

    console.log(`performance_glitch_user add-to-cart time: ${addTime}ms`);
    expect(await page.locator('[data-test="shopping-cart-badge"]').textContent()).toBe('1');
  });
});

test.describe('Performance - Stability', () => {

  test('should handle repeated navigation without degradation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    const timings: number[] = [];

    // Navigate between pages 10 times
    for (let i = 0; i < 10; i++) {
      const startTime = Date.now();
      await productsPage.goToCart();
      await page.goBack();
      await page.waitForLoadState('load');
      timings.push(Date.now() - startTime);
    }

    console.log('Navigation timings (ms):', timings.join(', '));

    // Last navigation should not be significantly slower than first
    const firstThreeAvg = timings.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
    const lastThreeAvg = timings.slice(-3).reduce((a, b) => a + b, 0) / 3;

    console.log(`First 3 avg: ${firstThreeAvg}ms, Last 3 avg: ${lastThreeAvg}ms`);
    // Last navigations should not be more than 3x slower (indicating memory leak)
    expect(lastThreeAvg).toBeLessThan(firstThreeAvg * 3);
  });
});
