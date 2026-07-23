import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { USERS } from './utils/test-data';

/**
 * Extended Products Page Tests
 * 
 * Covers product display validation, add/remove button states,
 * cart badge behavior, product navigation, and footer elements.
 */

test.describe('Products Page - Display & Inventory', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
  });

  test('should display exactly 6 products', async ({ page }) => {
    const products = page.locator('[data-test="inventory-item"]');
    await expect(products).toHaveCount(6);
  });

  test('should display name, description, price, image, and Add to Cart for each product', async ({ page }) => {
    const products = page.locator('[data-test="inventory-item"]');
    const count = await products.count();

    for (let i = 0; i < count; i++) {
      const product = products.nth(i);

      // Each product should have a name
      await expect(product.locator('[data-test="inventory-item-name"]')).toBeVisible();

      // Each product should have a description
      await expect(product.locator('[data-test="inventory-item-desc"]')).toBeVisible();

      // Each product should have a price
      const price = product.locator('[data-test="inventory-item-price"]');
      await expect(price).toBeVisible();
      const priceText = await price.textContent();
      expect(priceText).toMatch(/^\$\d+\.\d{2}$/);

      // Each product should have an image
      await expect(product.locator('img')).toBeVisible();

      // Each product should have Add to cart button
      await expect(product.getByRole('button', { name: 'Add to cart' })).toBeVisible();
    }
  });

  test('should have default sort order as Name A-Z', async ({ page }) => {
    const productsPage = new ProductsPage(page);

    const names = await productsPage.getAllProductNames();
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);

    // Verify the dropdown shows "Name (A to Z)" as selected
    const dropdown = page.locator('[data-test="product-sort-container"]');
    await expect(dropdown).toHaveValue('az');
  });

  test('should display product prices in correct $X.XX format', async ({ page }) => {
    const prices = page.locator('[data-test="inventory-item-price"]');
    const texts = await prices.allTextContents();

    for (const text of texts) {
      expect(text).toMatch(/^\$\d+\.\d{2}$/);
    }
  });

  test('should navigate to product detail when clicking product name', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.openProductDetail('Sauce Labs Backpack');
    await expect(page).toHaveURL(/inventory-item/);
  });

  test('should navigate to product detail when clicking product image', async ({ page }) => {
    const firstProduct = page.locator('[data-test="inventory-item"]').first();
    await firstProduct.locator('img').click();
    await page.waitForLoadState('load');
    await expect(page).toHaveURL(/inventory-item/);
  });
});

test.describe('Products Page - Cart Badge & Button States', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
  });

  test('should change button text to Remove after adding product', async ({ page }) => {
    const firstProduct = page.locator('[data-test="inventory-item"]').first();

    // Initially shows "Add to cart"
    await expect(firstProduct.getByRole('button', { name: 'Add to cart' })).toBeVisible();

    // Click Add to cart
    await firstProduct.getByRole('button', { name: 'Add to cart' }).click();

    // Button should now say "Remove"
    await expect(firstProduct.getByRole('button', { name: 'Remove' })).toBeVisible();
  });

  test('should revert button to Add to Cart after removing product', async ({ page }) => {
    const productsPage = new ProductsPage(page);

    // Add then remove
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.removeProductFromCart('Sauce Labs Backpack');

    // Button should revert
    const product = page.locator('[data-test="inventory-item"]')
      .filter({ hasText: 'Sauce Labs Backpack' });
    await expect(product.getByRole('button', { name: 'Add to cart' })).toBeVisible();
  });

  test('should show cart badge count of 6 after adding all products', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const allNames = await productsPage.getAllProductNames();

    for (const name of allNames) {
      await productsPage.addProductToCart(name);
    }

    const count = await productsPage.getCartItemCount();
    expect(count).toBe(6);
  });

  test('should hide cart badge when all items removed', async ({ page }) => {
    const productsPage = new ProductsPage(page);

    // Add and then remove
    await productsPage.addProductToCart('Sauce Labs Backpack');
    expect(await productsPage.getCartItemCount()).toBe(1);

    await productsPage.removeProductFromCart('Sauce Labs Backpack');
    expect(await productsPage.getCartItemCount()).toBe(0);

    // Badge should not be visible
    const badge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(badge).toBeHidden();
  });
});

test.describe('Products Page - Footer', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
  });

  test('should display footer social media links', async ({ page }) => {
    const footer = page.locator('footer');
    await footer.scrollIntoViewIfNeeded();

    await expect(page.locator('[data-test="social-twitter"]')).toBeVisible();
    await expect(page.locator('[data-test="social-facebook"]')).toBeVisible();
    await expect(page.locator('[data-test="social-linkedin"]')).toBeVisible();
  });

  test('should display footer copyright text', async ({ page }) => {
    const footer = page.locator('footer');
    await footer.scrollIntoViewIfNeeded();

    const copyrightText = page.locator('[data-test="footer-copy"]');
    await expect(copyrightText).toBeVisible();
    const text = await copyrightText.textContent();
    expect(text).toContain('Sauce Labs');
  });
});
