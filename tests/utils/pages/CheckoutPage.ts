import { Page, Locator, expect } from '@playwright/test';

export class CheckoutPage {
  private readonly firstNameField: Locator;
  private readonly lastNameField: Locator;
  private readonly zipCodeField: Locator;
  private readonly continueButton: Locator;
  private readonly cancelButton: Locator;
  private readonly finishButton: Locator;
  private readonly completeHeader: Locator;
  private readonly errorMessage: Locator;

  constructor(private page: Page) {
    this.firstNameField = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameField = page.getByRole('textbox', { name: 'Last Name' });
    this.zipCodeField = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.completeHeader = page.locator('[data-test="complete-header"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async fillShippingInfo(firstName: string, lastName: string, zipCode: string) {
    await this.firstNameField.fill(firstName);
    await this.lastNameField.fill(lastName);
    await this.zipCodeField.fill(zipCode);
  }

  async continueToOverview() {
    await this.continueButton.click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/checkout-step-two/);
  }

  async finishOrder() {
    await this.finishButton.click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/checkout-complete/);
  }

  async verifyOrderComplete() {
    await expect(this.completeHeader).toHaveText('Thank you for your order!');
  }

  async getOrderTotal(): Promise<string> {
    const totalLabel = this.page.locator('[data-test="total-label"]');
    return (await totalLabel.textContent()) ?? '';
  }

  async submitWithoutInfo() {
    await this.continueButton.click();
  }

  async getErrorMessage(): Promise<string> {
    await expect(this.errorMessage).toBeVisible();
    return (await this.errorMessage.textContent()) ?? '';
  }
}
