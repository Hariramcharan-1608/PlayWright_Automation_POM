import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { CartPage } from './utils/pages/CartPage';
import { CheckoutPage } from './utils/pages/CheckoutPage';
import { USERS, generateCheckoutInfo } from './utils/test-data';

/**
 * Data-Driven / Parameterized Testing
 * 
 * Demonstrates running the same test logic with multiple data sets.
 * Similar to TestNG @DataProvider or JUnit @ParameterizedTest.
 */

// ═══════════════════════════════════════════════════════════════
// PARAMETERIZED LOGIN TESTS
// ═══════════════════════════════════════════════════════════════
const loginTestData = [
  { user: 'locked_out_user', password: 'secret_sauce', expectedError: 'locked out' },
  { user: 'invalid_user', password: 'bad_pass', expectedError: 'do not match' },
  { user: '', password: 'secret_sauce', expectedError: 'Username is required' },
  { user: 'standard_user', password: '', expectedError: 'Password is required' },
];

test.describe('Data-Driven Login Validation', () => {
  for (const data of loginTestData) {
    test(`should show error for: ${data.user || '(empty username)'}`, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.navigate();
      await loginPage.loginExpectingError(data.user, data.password);

      const error = await loginPage.getErrorMessage();
      expect(error).toContain(data.expectedError);
    });
  }
});

// ═══════════════════════════════════════════════════════════════
// PARAMETERIZED PRODUCT PURCHASE
// ═══════════════════════════════════════════════════════════════
const products = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Sauce Labs Fleece Jacket',
  'Sauce Labs Onesie',
];

test.describe('Data-Driven Product Purchase', () => {
  for (const product of products) {
    test(`should purchase: ${product}`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      const productsPage = new ProductsPage(page);
      const cartPage = new CartPage(page);
      const checkoutPage = new CheckoutPage(page);

      // Login
      await loginPage.navigate();
      await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

      // Add specific product and checkout
      await productsPage.addProductToCart(product);
      expect(await productsPage.getCartItemCount()).toBe(1);

      await productsPage.goToCart();
      const items = await cartPage.getCartItemNames();
      expect(items).toContain(product);

      // Complete checkout
      await cartPage.proceedToCheckout();
      const info = generateCheckoutInfo();
      await checkoutPage.fillShippingInfo(info.firstName, info.lastName, info.zipCode);
      await checkoutPage.continueToOverview();
      await checkoutPage.finishOrder();
      await checkoutPage.verifyOrderComplete();
    });
  }
});

// ═══════════════════════════════════════════════════════════════
// PARAMETERIZED SORT VALIDATION
// ═══════════════════════════════════════════════════════════════
const sortOptions: Array<{ option: 'az' | 'za' | 'lohi' | 'hilo'; description: string }> = [
  { option: 'az', description: 'Name A-Z' },
  { option: 'za', description: 'Name Z-A' },
  { option: 'lohi', description: 'Price Low-High' },
  { option: 'hilo', description: 'Price High-Low' },
];

test.describe('Data-Driven Sort Validation', () => {
  for (const { option, description } of sortOptions) {
    test(`should sort products correctly: ${description}`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      const productsPage = new ProductsPage(page);

      await loginPage.navigate();
      await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);

      await productsPage.sortBy(option);

      if (option === 'az' || option === 'za') {
        const names = await productsPage.getAllProductNames();
        const sorted = [...names].sort((a, b) =>
          option === 'az' ? a.localeCompare(b) : b.localeCompare(a)
        );
        expect(names).toEqual(sorted);
      } else {
        const prices = await productsPage.getAllProductPrices();
        const sorted = [...prices].sort((a, b) =>
          option === 'lohi' ? a - b : b - a
        );
        expect(prices).toEqual(sorted);
      }
    });
  }
});
