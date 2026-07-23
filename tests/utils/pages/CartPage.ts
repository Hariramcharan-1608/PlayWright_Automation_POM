import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
  private readonly title: Locator;
  private readonly checkoutButton: Locator;
  private readonly continueShoppingButton: Locator;

  constructor(private page: Page) {
    this.title = page.locator('[data-test="title"]');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
  }

  async verifyPageLoaded() {
    await expect(this.title).toHaveText('Your Cart');
    await expect(this.page).toHaveURL(/cart/);
  }

  async getCartItemNames(): Promise<string[]> {
    const items = this.page.locator('[data-test="inventory-item-name"]');
    return items.allTextContents();
  }

  async getCartItemCount(): Promise<number> {
    const items = this.page.locator('[data-test="cart-item"]');
    return items.count();
  }

  async removeItem(productName: string) {
    const item = this.page.locator('[data-test="cart-item"]')
      .filter({ hasText: productName });
    await item.getByRole('button', { name: 'Remove' }).click();
  }

  async proceedToCheckout() {
    await this.checkoutButton.click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/checkout-step-one/);
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/inventory/);
  }
}
