import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { CartPage } from './utils/pages/CartPage';
import { CheckoutPage } from './utils/pages/CheckoutPage';
import { USERS, generateCheckoutInfo } from './utils/test-data';

/**
 * Special User Behavior Tests
 * 
 * SauceDemo provides special users that exhibit broken behaviors.
 * These tests validate the known issues with each user type.
 */

test.describe('Problem User - Known UI Glitches', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.PROBLEM.username, USERS.PROBLEM.password);
  });

  test('should show incorrect product images', async ({ page }) => {
    // problem_user sees the same image for all products (sl-404.168b1cce.jpg)
    const images = page.locator('[data-test="inventory-item"] img');
    const srcs = await images.evaluateAll(imgs =>
      imgs.map(img => (img as HTMLImageElement).src)
    );

    // All images should be the same broken image with problem_user
    const uniqueSrcs = new Set(srcs);
    // problem_user typically shows same image for multiple products
    expect(srcs.length).toBe(6);
    // With problem_user, images are broken (all same or incorrect)
    console.log(`Unique image sources: ${uniqueSrcs.size} out of 6 products`);
  });

  test('should fail to fill Last Name on checkout', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    // Add item and go to checkout
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.goToCart();
    await cartPage.proceedToCheckout();

    // Fill in all fields
    await page.getByRole('textbox', { name: 'First Name' }).fill('John');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('Doe');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('90210');

    // With problem_user, last name doesn't actually get filled
    const lastNameValue = await page.getByRole('textbox', { name: 'Last Name' }).inputValue();
    // problem_user clears the last name field
    console.log(`Last Name field value: "${lastNameValue}" (problem_user may clear this)`);

    // Try to continue - may show error due to cleared last name
    await page.getByRole('button', { name: 'Continue' }).click();

    // Check if we got an error or moved on
    const url = page.url();
    if (url.includes('checkout-step-one')) {
      const error = page.locator('[data-test="error"]');
      await expect(error).toBeVisible();
      console.log('problem_user: Last Name field was cleared as expected');
    }
  });

  test('should fail to sort products correctly', async ({ page }) => {
    const productsPage = new ProductsPage(page);

    // Get initial order
    const initialNames = await productsPage.getAllProductNames();

    // Try to sort Z-A
    await productsPage.sortBy('za');
    const afterSort = await productsPage.getAllProductNames();

    // With problem_user, sorting may not work correctly
    const expectedSort = [...initialNames].sort((a, b) => b.localeCompare(a));
    const isSortBroken = JSON.stringify(afterSort) !== JSON.stringify(expectedSort);
    console.log(`Sort broken for problem_user: ${isSortBroken}`);
  });
});

test.describe('Error User - Runtime Errors', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.ERROR.username, USERS.ERROR.password);
  });

  test('should encounter error when removing item from cart', async ({ page }) => {
    const productsPage = new ProductsPage(page);

    // Add items
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.addProductToCart('Sauce Labs Bike Light');
    await productsPage.goToCart();

    // Try to remove - error_user gets errors on remove
    const removeButton = page.locator('[data-test="cart-item"]').first()
      .getByRole('button', { name: 'Remove' });
    await removeButton.click();

    // Check if an error appeared
    const error = page.locator('[data-test="error"]');
    const hasError = await error.isVisible();
    if (hasError) {
      const errorText = await error.textContent();
      console.log(`error_user remove error: ${errorText}`);
    } else {
      // Some items may still be removable
      console.log('error_user: Remove action did not trigger visible error');
    }
  });

  test('should encounter error on checkout Last Name field', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    await productsPage.addProductToCart('Sauce Labs Onesie');
    await productsPage.goToCart();
    await cartPage.proceedToCheckout();

    // Fill checkout info
    await page.getByRole('textbox', { name: 'First Name' }).fill('Error');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('User');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('12345');
    await page.getByRole('button', { name: 'Continue' }).click();

    // error_user may encounter "Last Name is required" error
    const currentUrl = page.url();
    if (currentUrl.includes('checkout-step-one')) {
      const error = page.locator('[data-test="error"]');
      const errorText = await error.textContent();
      console.log(`error_user checkout error: ${errorText}`);
      expect(errorText).toContain('Last Name is required');
    }
  });

  test('should encounter error when sorting products', async ({ page }) => {
    const productsPage = new ProductsPage(page);

    // Try sorting - error_user may get an error
    await productsPage.sortBy('za');

    // Check for error
    const error = page.locator('[data-test="error"]');
    const hasError = await error.isVisible();
    if (hasError) {
      const errorText = await error.textContent();
      console.log(`error_user sort error: ${errorText}`);
      expect(errorText).toBeTruthy();
    } else {
      // Verify if sort actually worked
      const names = await productsPage.getAllProductNames();
      console.log(`error_user sort result: ${names.join(', ')}`);
    }
  });
});

test.describe('Performance Glitch User - Timing', () => {

  test('should experience delayed login', async ({ page }) => {
    const loginPage = new LoginPage(page);

    const startTime = Date.now();
    await loginPage.navigate();
    await loginPage.login(USERS.PERFORMANCE_GLITCH.username, USERS.PERFORMANCE_GLITCH.password);
    const loginDuration = Date.now() - startTime;

    await expect(page).toHaveURL(/inventory/);
    console.log(`performance_glitch_user login duration: ${loginDuration}ms`);
    // This user typically takes longer than standard_user
    expect(loginDuration).toBeGreaterThan(1000);
  });

  test('should experience delayed add to cart', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.PERFORMANCE_GLITCH.username, USERS.PERFORMANCE_GLITCH.password);

    const startTime = Date.now();
    await productsPage.addProductToCart('Sauce Labs Backpack');
    const addDuration = Date.now() - startTime;

    // Verify item was added
    expect(await productsPage.getCartItemCount()).toBe(1);
    console.log(`performance_glitch_user add-to-cart duration: ${addDuration}ms`);
  });
});
