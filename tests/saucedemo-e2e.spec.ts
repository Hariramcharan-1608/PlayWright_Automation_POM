import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { CartPage } from './utils/pages/CartPage';
import { CheckoutPage } from './utils/pages/CheckoutPage';
import { USERS, generateCheckoutInfo } from './utils/test-data';

test.describe('SauceDemo - E2E Purchase Flow', () => {

  test('should complete a full purchase of multiple items', async ({ page }) => {
    // Initialize page objects
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    // Step 1: Navigate and login
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    // Step 2: Verify products page loaded
    await productsPage.verifyPageLoaded();

    // Step 3: Add multiple items to cart
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.addProductToCart('Sauce Labs Bike Light');
    await productsPage.addProductToCart('Sauce Labs Fleece Jacket');

    // Step 4: Verify cart badge count
    const cartCount = await productsPage.getCartItemCount();
    expect(cartCount).toBe(3);

    // Step 5: Navigate to cart and verify items
    await productsPage.goToCart();
    await cartPage.verifyPageLoaded();
    const itemNames = await cartPage.getCartItemNames();
    expect(itemNames).toContain('Sauce Labs Backpack');
    expect(itemNames).toContain('Sauce Labs Bike Light');
    expect(itemNames).toContain('Sauce Labs Fleece Jacket');

    // Step 6: Proceed to checkout
    await cartPage.proceedToCheckout();

    // Step 7: Fill shipping information with dynamic test data
    const checkoutInfo = generateCheckoutInfo();
    await checkoutPage.fillShippingInfo(
      checkoutInfo.firstName,
      checkoutInfo.lastName,
      checkoutInfo.zipCode
    );
    await checkoutPage.continueToOverview();

    // Step 8: Verify order total is displayed and finish
    const total = await checkoutPage.getOrderTotal();
    expect(total).toContain('$');
    await checkoutPage.finishOrder();

    // Step 9: Verify order confirmation
    await checkoutPage.verifyOrderComplete();
  });

  test('should remove an item from cart before checkout', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    // Step 1: Login
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    // Step 2: Add items
    await productsPage.addProductToCart('Sauce Labs Onesie');
    await productsPage.addProductToCart('Sauce Labs Bolt T-Shirt');

    // Step 3: Go to cart and remove one item
    await productsPage.goToCart();
    await cartPage.removeItem('Sauce Labs Onesie');
    const remaining = await cartPage.getCartItemCount();
    expect(remaining).toBe(1);

    // Step 4: Complete checkout with remaining item
    await cartPage.proceedToCheckout();
    const checkoutInfo = generateCheckoutInfo();
    await checkoutPage.fillShippingInfo(
      checkoutInfo.firstName,
      checkoutInfo.lastName,
      checkoutInfo.zipCode
    );
    await checkoutPage.continueToOverview();
    await checkoutPage.finishOrder();
    await checkoutPage.verifyOrderComplete();
  });
});

test.describe('SauceDemo - Login Scenarios', () => {

  test('should reject locked out user', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.loginExpectingError(USERS.LOCKED_OUT.username, USERS.LOCKED_OUT.password);

    const error = await loginPage.getErrorMessage();
    expect(error).toContain('locked out');
  });

  test('should reject invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.loginExpectingError('invalid_user', 'wrong_password');

    const error = await loginPage.getErrorMessage();
    expect(error).toContain('do not match');
  });

  test('should show error for empty username', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.loginExpectingError('', USERS.STANDARD.password);

    const error = await loginPage.getErrorMessage();
    expect(error).toContain('Username is required');
  });
});

test.describe('SauceDemo - Product Sorting', () => {

  test('should sort products by price low to high', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    // Sort by price low-to-high
    await productsPage.sortBy('lohi');
    const prices = await productsPage.getAllProductPrices();

    // Verify prices are in ascending order
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
    }
  });

  test('should sort products by name Z to A', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

    // Sort by name Z-A
    await productsPage.sortBy('za');
    const names = await productsPage.getAllProductNames();

    // Verify names are in descending alphabetical order
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });
});

test.describe('SauceDemo - Checkout Validation', () => {

  test('should show error when submitting checkout without info', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.goToCart();
    await cartPage.proceedToCheckout();

    // Submit without filling any info
    await checkoutPage.submitWithoutInfo();
    const error = await checkoutPage.getErrorMessage();
    expect(error).toContain('First Name is required');
  });
});
