import { expect, Locator, Page } from '@playwright/test';
import { UI_ROUTES } from '../support/urls';

export class LoginPage {
  readonly page: Page;

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('senha');
    this.loginButton = page.getByTestId('entrar');
  }

  async navigate(): Promise<void> {
    await this.page.goto(UI_ROUTES.login);
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async expectAdminHomePage(): Promise<void> {
    await expect(this.page).toHaveURL(UI_ROUTES.adminHome);
  }

  async expectNonAdminHomePage(): Promise<void> {
    await expect(this.page).toHaveURL(UI_ROUTES.nonAdminHome);
  }

  async expectLoginPageVisible(): Promise<void> {
  await expect(this.emailInput).toBeVisible();
  await expect(this.passwordInput).toBeVisible();
  await expect(this.loginButton).toBeVisible();
 }
}