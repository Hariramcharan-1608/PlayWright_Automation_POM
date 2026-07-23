import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { CartPage } from './utils/pages/CartPage';
import { CheckoutPage } from './utils/pages/CheckoutPage';
import { USERS, generateCheckoutInfo } from './utils/test-data';

/**
 * Extended Visual Regression Tests
 * 
 * Covers checkout pages, order confirmation, product detail,
 * and visual comparison for special users.
 */

test.describe('Visual Regression - Extended Pages', () => {

  test('checkout step one page looks correct', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.goToCart();
    await cartPage.proceedToCheckout();
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('checkout-step-one.png', {
      maxDiffPixels: 100,
      fullPage: true,
    });
  });

  test('checkout step two (overview) page looks correct', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.addProductToCart('Sauce Labs Bike Light');
    await productsPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillShippingInfo('Visual', 'Test', '90210');
    await checkoutPage.continueToOverview();
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('checkout-step-two.png', {
      maxDiffPixels: 100,
      fullPage: true,
    });
  });

  test('order complete page looks correct', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillShippingInfo('Visual', 'Test', '90210');
    await checkoutPage.continueToOverview();
    await checkoutPage.finishOrder();
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('checkout-complete.png', {
      maxDiffPixels: 100,
      fullPage: true,
    });
  });

  test('product detail page looks correct', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.openProductDetail('Sauce Labs Backpack');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('product-detail.png', {
      maxDiffPixels: 150,
      fullPage: true,
    });
  });
});

test.describe('Visual Regression - Special Users', () => {

  test('problem_user products page shows visual glitches', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.PROBLEM.username, USERS.PROBLEM.password);
    await page.waitForLoadState('networkidle');

    // This screenshot will differ from standard_user baseline
    // Useful for detecting when problem_user behavior changes
    await expect(page).toHaveScreenshot('products-page-problem-user.png', {
      maxDiffPixels: 500,
      fullPage: true,
    });
  });

  test('visual_user products page detects layout issues', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.VISUAL.username, USERS.VISUAL.password);
    await page.waitForLoadState('networkidle');

    // visual_user has intentional visual inconsistencies
    await expect(page).toHaveScreenshot('products-page-visual-user.png', {
      maxDiffPixels: 500,
      fullPage: true,
    });
  });
});
