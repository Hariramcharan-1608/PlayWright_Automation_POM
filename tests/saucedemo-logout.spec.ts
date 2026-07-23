import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { CartPage } from './utils/pages/CartPage';
import { SidebarMenu } from './utils/pages/SidebarMenu';
import { USERS } from './utils/test-data';

/**
 * Logout & Session Management Tests
 * 
 * Covers logout from various pages, session invalidation,
 * and browser back button behavior after logout.
 */

test.describe('Logout - Session Management', () => {

  test('should logout from inventory page via burger menu', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const sidebar = new SidebarMenu(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await expect(page).toHaveURL(/inventory/);

    // Logout
    await sidebar.open();
    await sidebar.clickLogout();

    // Should be on login page
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('should logout from cart page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const sidebar = new SidebarMenu(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.goToCart();
    await expect(page).toHaveURL(/cart/);

    // Logout from cart page
    await sidebar.open();
    await sidebar.clickLogout();

    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('should not access authenticated pages using back button after logout', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const sidebar = new SidebarMenu(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await expect(page).toHaveURL(/inventory/);

    // Logout
    await sidebar.open();
    await sidebar.clickLogout();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();

    // Try going back
    await page.goBack();
    await page.waitForLoadState('load');

    // Should show error about needing to login
    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    const text = await errorMessage.textContent();
    expect(text).toContain('You can only access');
  });

  test('should not access inventory via direct URL after logout', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const sidebar = new SidebarMenu(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    // Logout
    await sidebar.open();
    await sidebar.clickLogout();

    // Try to access inventory directly
    await page.goto('/inventory.html');
    await page.waitForLoadState('load');

    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    const text = await errorMessage.textContent();
    expect(text).toContain("You can only access '/inventory.html' when you are logged in");
  });
});
