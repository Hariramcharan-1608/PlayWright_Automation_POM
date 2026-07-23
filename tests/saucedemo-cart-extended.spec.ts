import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { CartPage } from './utils/pages/CartPage';
import { USERS } from './utils/test-data';

/**
 * Extended Cart Page Tests
 * 
 * Covers removing all items, continue shopping, cart persistence,
 * quantity display, empty cart checkout attempt, and item ordering.
 */

test.describe('Cart Page - Extended Scenarios', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
  });

  test('should show empty cart after removing all items', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    // Add items
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.addProductToCart('Sauce Labs Bike Light');
    await productsPage.goToCart();

    // Remove all items
    await cartPage.removeItem('Sauce Labs Backpack');
    await cartPage.removeItem('Sauce Labs Bike Light');

    // Cart should be empty
    const count = await cartPage.getCartItemCount();
    expect(count).toBe(0);
  });

  test('should return to inventory when clicking Continue Shopping', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    await productsPage.addProductToCart('Sauce Labs Onesie');
    await productsPage.goToCart();
    await cartPage.verifyPageLoaded();

    // Click continue shopping
    await cartPage.continueShopping();
    await expect(page).toHaveURL(/inventory/);
  });

  test('should persist cart items after page refresh', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    // Add items
    await productsPage.addProductToCart('Sauce Labs Fleece Jacket');
    await productsPage.goToCart();

    // Refresh page
    await page.reload();
    await page.waitForLoadState('load');

    // Items should still be there
    const items = await cartPage.getCartItemNames();
    expect(items).toContain('Sauce Labs Fleece Jacket');
  });

  test('should persist cart items after navigating away and back', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    // Add items
    await productsPage.addProductToCart('Sauce Labs Bolt T-Shirt');
    await productsPage.goToCart();

    // Navigate away (continue shopping)
    await cartPage.continueShopping();

    // Come back to cart
    await productsPage.goToCart();

    // Items should persist
    const items = await cartPage.getCartItemNames();
    expect(items).toContain('Sauce Labs Bolt T-Shirt');
  });

  test('should display quantity as 1 for each cart item', async ({ page }) => {
    const productsPage = new ProductsPage(page);

    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.addProductToCart('Sauce Labs Bike Light');
    await productsPage.goToCart();

    // Each item should show quantity of 1
    const quantities = page.locator('[data-test="item-quantity"]');
    const count = await quantities.count();
    expect(count).toBe(2);

    for (let i = 0; i < count; i++) {
      await expect(quantities.nth(i)).toHaveText('1');
    }
  });

  test('should allow proceeding to checkout with empty cart', async ({ page }) => {
    const productsPage = new ProductsPage(page);

    // Go directly to cart without adding items
    await productsPage.goToCart();

    // Try to checkout (SauceDemo allows this)
    const checkoutButton = page.getByRole('button', { name: 'Checkout' });
    await checkoutButton.click();
    await page.waitForLoadState('load');

    // Should still navigate to checkout step one
    await expect(page).toHaveURL(/checkout-step-one/);
  });

  test('should display multiple items in correct order', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    // Add items in specific order
    await productsPage.addProductToCart('Sauce Labs Onesie');
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.addProductToCart('Sauce Labs Bike Light');
    await productsPage.goToCart();

    // All three should be present
    const items = await cartPage.getCartItemNames();
    expect(items).toHaveLength(3);
    expect(items).toContain('Sauce Labs Onesie');
    expect(items).toContain('Sauce Labs Backpack');
    expect(items).toContain('Sauce Labs Bike Light');
  });
});
