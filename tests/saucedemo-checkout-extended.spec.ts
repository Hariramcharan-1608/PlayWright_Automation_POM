import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { CartPage } from './utils/pages/CartPage';
import { CheckoutPage } from './utils/pages/CheckoutPage';
import { USERS, generateCheckoutInfo } from './utils/test-data';

/**
 * Extended Checkout Tests
 * 
 * Covers all checkout validation scenarios, step two (overview) verification,
 * order completion behavior, cancel buttons, and edge cases.
 */

test.describe('Checkout Step One - Form Validation', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.goToCart();
    await cartPage.proceedToCheckout();
  });

  test('should show error for missing last name', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.fillShippingInfo('John', '', '90210');
    await checkoutPage.submitWithoutInfo();

    const error = await checkoutPage.getErrorMessage();
    expect(error).toContain('Last Name is required');
  });

  test('should show error for missing zip code', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.fillShippingInfo('John', 'Doe', '');
    await checkoutPage.submitWithoutInfo();

    const error = await checkoutPage.getErrorMessage();
    expect(error).toContain('Postal Code is required');
  });

  test('should show error when all fields are empty', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.submitWithoutInfo();

    const error = await checkoutPage.getErrorMessage();
    expect(error).toContain('First Name is required');
  });

  test('should navigate back to cart when clicking Cancel', async ({ page }) => {
    const cancelButton = page.getByRole('button', { name: 'Cancel' });
    await cancelButton.click();
    await page.waitForLoadState('load');

    await expect(page).toHaveURL(/cart/);
  });

  test('should dismiss checkout error using X button', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    // Trigger error
    await checkoutPage.submitWithoutInfo();

    const errorContainer = page.locator('[data-test="error"]');
    await expect(errorContainer).toBeVisible();

    // Click X to dismiss
    const closeButton = page.locator('.error-button');
    await closeButton.click();

    await expect(errorContainer).toBeHidden();
  });

  test('should accept special characters in fields', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.fillShippingInfo("O'Brien", 'Müller-Schmidt', 'AB1 2CD');
    await checkoutPage.continueToOverview();

    // Should proceed without error
    await expect(page).toHaveURL(/checkout-step-two/);
  });

  test('should accept very long input in fields', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const longName = 'A'.repeat(100);

    await checkoutPage.fillShippingInfo(longName, longName, '12345');
    await checkoutPage.continueToOverview();

    await expect(page).toHaveURL(/checkout-step-two/);
  });
});

test.describe('Checkout Step Two - Order Overview', () => {

  test.beforeEach(async ({ page }) => {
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

    const info = generateCheckoutInfo();
    await checkoutPage.fillShippingInfo(info.firstName, info.lastName, info.zipCode);
    await checkoutPage.continueToOverview();
  });

  test('should display all cart items in order overview', async ({ page }) => {
    const items = page.locator('[data-test="inventory-item-name"]');
    const names = await items.allTextContents();

    expect(names).toContain('Sauce Labs Backpack');
    expect(names).toContain('Sauce Labs Bike Light');
  });

  test('should calculate item total correctly', async ({ page }) => {
    const subtotalLabel = page.locator('[data-test="subtotal-label"]');
    const subtotalText = await subtotalLabel.textContent();

    // Backpack = $29.99, Bike Light = $9.99, total = $39.98
    expect(subtotalText).toContain('$39.98');
  });

  test('should calculate tax correctly', async ({ page }) => {
    const taxLabel = page.locator('[data-test="tax-label"]');
    const taxText = await taxLabel.textContent();

    // Tax is 8% of subtotal: 39.98 * 0.08 = $3.20
    expect(taxText).toContain('$3.20');
  });

  test('should display correct total (items + tax)', async ({ page }) => {
    const totalLabel = page.locator('[data-test="total-label"]');
    const totalText = await totalLabel.textContent();

    // $39.98 + $3.20 = $43.18
    expect(totalText).toContain('$43.18');
  });

  test('should display payment information section', async ({ page }) => {
    const paymentInfo = page.locator('[data-test="payment-info-label"]');
    await expect(paymentInfo).toBeVisible();

    const paymentValue = page.locator('[data-test="payment-info-value"]');
    await expect(paymentValue).toBeVisible();
    const text = await paymentValue.textContent();
    expect(text).toContain('SauceCard');
  });

  test('should display shipping information section', async ({ page }) => {
    const shippingInfo = page.locator('[data-test="shipping-info-label"]');
    await expect(shippingInfo).toBeVisible();

    const shippingValue = page.locator('[data-test="shipping-info-value"]');
    await expect(shippingValue).toBeVisible();
    const text = await shippingValue.textContent();
    expect(text?.toLowerCase()).toContain('pony express');
  });

  test('should navigate to inventory when clicking Cancel on overview', async ({ page }) => {
    const cancelButton = page.getByRole('button', { name: 'Cancel' });
    await cancelButton.click();
    await page.waitForLoadState('load');

    await expect(page).toHaveURL(/inventory/);
  });
});

test.describe('Checkout Complete - Order Confirmation', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.goToCart();
    await cartPage.proceedToCheckout();

    const info = generateCheckoutInfo();
    await checkoutPage.fillShippingInfo(info.firstName, info.lastName, info.zipCode);
    await checkoutPage.continueToOverview();
    await checkoutPage.finishOrder();
  });

  test('should display confirmation image', async ({ page }) => {
    const image = page.locator('[data-test="pony-express"]');
    await expect(image).toBeVisible();
  });

  test('should navigate back to inventory using Back Home button', async ({ page }) => {
    const backHomeButton = page.getByRole('button', { name: 'Back Home' });
    await backHomeButton.click();
    await page.waitForLoadState('load');

    await expect(page).toHaveURL(/inventory/);
  });

  test('should have empty cart after order completion', async ({ page }) => {
    // Navigate back to products
    const backHomeButton = page.getByRole('button', { name: 'Back Home' });
    await backHomeButton.click();
    await page.waitForLoadState('load');

    // Cart badge should not be visible
    const badge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(badge).toBeHidden();
  });

  test('should not show cart badge on confirmation page', async ({ page }) => {
    const badge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(badge).toBeHidden();
  });
});
