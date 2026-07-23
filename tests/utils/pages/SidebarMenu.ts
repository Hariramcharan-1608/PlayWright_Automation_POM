import { Page, Locator, expect } from '@playwright/test';

export class SidebarMenu {
  private readonly burgerMenuButton: Locator;
  private readonly closeMenuButton: Locator;
  private readonly allItemsLink: Locator;
  private readonly aboutLink: Locator;
  private readonly logoutLink: Locator;
  private readonly resetLink: Locator;
  private readonly menuWrap: Locator;

  constructor(private page: Page) {
    this.burgerMenuButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeMenuButton = page.getByRole('button', { name: 'Close Menu' });
    this.allItemsLink = page.getByRole('link', { name: 'All Items' });
    this.aboutLink = page.getByRole('link', { name: 'About' });
    this.logoutLink = page.getByRole('link', { name: 'Logout' });
    this.resetLink = page.getByRole('link', { name: 'Reset App State' });
    this.menuWrap = page.locator('.bm-menu-wrap');
  }

  async open() {
    await this.burgerMenuButton.click();
    await expect(this.allItemsLink).toBeVisible();
  }

  async close() {
    await this.closeMenuButton.click();
    await expect(this.menuWrap).toHaveAttribute('aria-hidden', 'true');
  }

  async clickAllItems() {
    await this.allItemsLink.click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/inventory/);
  }

  async clickAbout() {
    await this.aboutLink.click();
    await this.page.waitForLoadState('load');
  }

  async clickLogout() {
    await this.logoutLink.click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/$/);
  }

  async clickResetAppState() {
    await this.resetLink.click();
  }

  async isMenuVisible(): Promise<boolean> {
    const ariaHidden = await this.menuWrap.getAttribute('aria-hidden');
    return ariaHidden === 'false';
  }
}
