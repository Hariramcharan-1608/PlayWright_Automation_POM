import { test, expect } from '@playwright/test';
import { LoginPage } from './utils/pages/LoginPage';
import { ProductsPage } from './utils/pages/ProductsPage';
import { ProductDetailPage } from './utils/pages/ProductDetailPage';
import { USERS } from './utils/test-data';

/**
 * Product Detail Page Tests
 * 
 * Covers navigation to product detail, information display,
 * cart operations from detail page, and back navigation.
 */

test.describe('Product Detail Page', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(USERS.STANDARD.username, USERS.STANDARD.password);
  });

  test('should display all product information on detail page', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const detailPage = new ProductDetailPage(page);

    // Step 1: Navigate to product detail
    await productsPage.openProductDetail('Sauce Labs Backpack');
    await detailPage.verifyPageLoaded();

    // Step 2: Verify all info is displayed
    const name = await detailPage.getProductName();
    expect(name).toBe('Sauce Labs Backpack');

    const description = await detailPage.getProductDescription();
    expect(description.length).toBeGreaterThan(0);

    const price = await detailPage.getProductPrice();
    expect(price).toMatch(/^\$\d+\.\d{2}$/);

    const imageVisible = await detailPage.isImageDisplayed();
    expect(imageVisible).toBe(true);
  });

  test('should add product to cart from detail page', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const detailPage = new ProductDetailPage(page);

    await productsPage.openProductDetail('Sauce Labs Bike Light');
    await detailPage.verifyPageLoaded();

    // Step 1: Add to cart
    await detailPage.addToCart();

    // Step 2: Verify Remove button appears
    const removeVisible = await detailPage.isRemoveVisible();
    expect(removeVisible).toBe(true);

    // Step 3: Verify cart badge shows 1
    const badgeCount = await detailPage.getCartBadgeCount();
    expect(badgeCount).toBe(1);
  });

  test('should remove product from cart on detail page', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const detailPage = new ProductDetailPage(page);

    await productsPage.openProductDetail('Sauce Labs Bolt T-Shirt');
    await detailPage.verifyPageLoaded();

    // Step 1: Add to cart
    await detailPage.addToCart();
    expect(await detailPage.getCartBadgeCount()).toBe(1);

    // Step 2: Remove from cart
    await detailPage.removeFromCart();

    // Step 3: Verify Add to cart button reappears
    const addVisible = await detailPage.isAddToCartVisible();
    expect(addVisible).toBe(true);

    // Step 4: Cart badge should be gone
    expect(await detailPage.getCartBadgeCount()).toBe(0);
  });

  test('should navigate back to products page using Back button', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const detailPage = new ProductDetailPage(page);

    await productsPage.openProductDetail('Sauce Labs Fleece Jacket');
    await detailPage.verifyPageLoaded();

    // Click back to products
    await detailPage.goBackToProducts();
    await expect(page).toHaveURL(/inventory/);

    // Verify products are still displayed
    const products = page.locator('[data-test="inventory-item"]');
    await expect(products).toHaveCount(6);
  });

  test('should update cart badge from detail page', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const detailPage = new ProductDetailPage(page);

    // Add one item from products page first
    await productsPage.addProductToCart('Sauce Labs Onesie');

    // Navigate to detail of another product
    await productsPage.openProductDetail('Sauce Labs Backpack');
    await detailPage.verifyPageLoaded();

    // Cart badge should show 1
    expect(await detailPage.getCartBadgeCount()).toBe(1);

    // Add this product too
    await detailPage.addToCart();

    // Cart badge should now show 2
    expect(await detailPage.getCartBadgeCount()).toBe(2);
  });

  test('should display product image correctly on detail page', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const detailPage = new ProductDetailPage(page);

    await productsPage.openProductDetail('Sauce Labs Backpack');
    await detailPage.verifyPageLoaded();

    // Verify image element exists and has a valid src
    const image = page.locator('img.inventory_details_img');
    await expect(image).toBeVisible();
    const src = await image.getAttribute('src');
    expect(src).toBeTruthy();
    expect(src).toContain('/static/media/');
  });
});
