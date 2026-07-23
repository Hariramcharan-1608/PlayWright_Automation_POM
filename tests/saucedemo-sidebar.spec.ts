import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { SidebarMenu } from './utils/pages/SidebarMenu';
import { USERS } from './utils/test-data';

/**
 * Sidebar / Hamburger Menu Tests
 * 
 * Covers menu open/close, navigation links, reset app state,
 * and menu overlay behavior.
 */

test.describe('Sidebar Menu - Navigation', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
  });

  test('should open and close sidebar menu', async ({ page }) => {
    const sidebar = new SidebarMenu(page);

    // Open menu
    await sidebar.open();
    expect(await sidebar.isMenuVisible()).toBe(true);

    // Close menu
    await sidebar.close();
    // Wait for animation to complete
    await page.waitForTimeout(500);
    expect(await sidebar.isMenuVisible()).toBe(false);
  });

  test('should navigate to All Items from sidebar', async ({ page }) => {
    const sidebar = new SidebarMenu(page);
    const productsPage = new ProductsPage(page);

    // Go to cart first
    await productsPage.goToCart();
    await expect(page).toHaveURL(/cart/);

    // Open menu and click All Items
    await sidebar.open();
    await sidebar.clickAllItems();

    // Should be back on inventory
    await expect(page).toHaveURL(/inventory/);
  });

  test('should navigate to About page from sidebar', async ({ page }) => {
    const sidebar = new SidebarMenu(page);

    await sidebar.open();
    await sidebar.clickAbout();

    // About links to saucelabs.com
    await expect(page).toHaveURL(/saucelabs\.com/);
  });

  test('should logout via sidebar menu', async ({ page }) => {
    const sidebar = new SidebarMenu(page);

    await sidebar.open();
    await sidebar.clickLogout();

    // Should be back on login page
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('should reset app state and clear cart', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const sidebar = new SidebarMenu(page);

    // Step 1: Add items to cart
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.addProductToCart('Sauce Labs Bike Light');
    expect(await productsPage.getCartItemCount()).toBe(2);

    // Step 2: Reset app state via menu
    await sidebar.open();
    await sidebar.clickResetAppState();
    await sidebar.close();

    // Step 3: Cart badge should be gone
    await page.waitForTimeout(500);
    const badge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(badge).toBeHidden();
  });
});
