import { Page, Locator, expect } from '@playwright/test';

export class ProductsPage {
  private readonly title: Locator;
  private readonly sortDropdown: Locator;
  private readonly cartBadge: Locator;
  private readonly cartLink: Locator;
  private readonly burgerMenuButton: Locator;

  constructor(private page: Page) {
    this.title = page.locator('[data-test="title"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.burgerMenuButton = page.getByRole('button', { name: 'Open Menu' });
  }

  async verifyPageLoaded() {
    await expect(this.title).toHaveText('Products');
    await expect(this.page).toHaveURL(/inventory/);
  }

  async addProductToCart(productName: string) {
    const productCard = this.page.locator('[data-test="inventory-item"]')
      .filter({ hasText: productName });
    await productCard.getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeProductFromCart(productName: string) {
    const productCard = this.page.locator('[data-test="inventory-item"]')
      .filter({ hasText: productName });
    await productCard.getByRole('button', { name: 'Remove' }).click();
  }

  async getCartItemCount(): Promise<number> {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return 0;
    const text = await this.cartBadge.textContent();
    return parseInt(text ?? '0', 10);
  }

  async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo') {
    await this.sortDropdown.selectOption(option);
  }

  async goToCart() {
    await this.cartLink.click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/cart/);
  }

  async openProductDetail(productName: string) {
    await this.page.locator('[data-test="inventory-item"]')
      .filter({ hasText: productName })
      .locator('[data-test="inventory-item-name"]')
      .click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/inventory-item/);
  }

  async getAllProductNames(): Promise<string[]> {
    const items = this.page.locator('[data-test="inventory-item-name"]');
    return items.allTextContents();
  }

  async getAllProductPrices(): Promise<number[]> {
    const prices = this.page.locator('[data-test="inventory-item-price"]');
    const texts = await prices.allTextContents();
    return texts.map(t => parseFloat(t.replace('$', '')));
  }

  async logout() {
    await this.burgerMenuButton.click();
    await this.page.getByRole('link', { name: 'Logout' }).click();
    await this.page.waitForLoadState('load');
  }
}
