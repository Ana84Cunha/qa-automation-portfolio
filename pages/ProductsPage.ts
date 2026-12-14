import { expect, Locator, Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { UI_ROUTES } from '../support/urls';

const MAX_SAFE_INTEGER = '9007199254740991';

type MissingProductField = 'name' | 'price' | 'description' | 'quantity';

export class ProductsPage {
  readonly page: Page;

  readonly dashboardRegisterButton: Locator;
  readonly navigationRegisterLink: Locator;
  readonly navigationListLink: Locator;

  readonly nameInput: Locator;
  readonly priceInput: Locator;
  readonly descriptionInput: Locator;
  readonly quantityInput: Locator;
  readonly imageInput: Locator;
  readonly registerButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.dashboardRegisterButton = page.getByTestId('cadastrarProdutos');
    this.navigationRegisterLink = page.getByTestId('cadastrar-produtos');
    this.navigationListLink = page.getByTestId('listar-produtos');

    this.nameInput = page.getByTestId('nome');
    this.priceInput = page.getByTestId('preco');
    this.descriptionInput = page.getByTestId('descricao');
    this.quantityInput = page.getByTestId('quantity');
    this.imageInput = page.getByTestId('imagem');

    this.registerButton = page.getByRole('button', {
      name: 'Cadastrar',
      exact: true,
    });
  }

  async navigateFromDashboard(): Promise<void> {
    await this.dashboardRegisterButton.click();
  }

  async navigateFromNavigationMenu(): Promise<void> {
    await this.navigationRegisterLink.click();
  }

  async navigateToProductListFromNavigationMenu(): Promise<void> {
    await this.navigationListLink.click();
  }

  async navigateDirectlyToProductRegistrationPage(): Promise<void> {
    await this.page.goto(UI_ROUTES.productRegistration);
  }

  async navigateDirectlyToProductListPage(): Promise<void> {
    await this.page.goto(UI_ROUTES.productList);
  }

  async expectProductRegistrationPage(): Promise<void> {
    await expect(this.page).toHaveURL(UI_ROUTES.productRegistration);
  }

  async expectProductListPage(): Promise<void> {
    await expect(this.page).toHaveURL(UI_ROUTES.productList);
  }

  async fillProductForm(
    name: string,
    price: string,
    description: string,
    quantity: string,
    imagePath: string
  ): Promise<void> {
    await this.nameInput.fill(name);
    await this.priceInput.fill(price);
    await this.descriptionInput.fill(description);
    await this.quantityInput.fill(quantity);
    await this.imageInput.setInputFiles(imagePath);
  }

  async submitProductForm(): Promise<void> {
    await expect(this.registerButton).toBeVisible();
    await expect(this.registerButton).toBeEnabled();

    await this.registerButton.click();
  }

  async submitEmptyProductForm(): Promise<void> {
    await this.submitProductForm();
  }

  async expectRequiredFieldsInvalid(): Promise<void> {
    const requiredMessages = [
      'Nome é obrigatório',
      'Preco é obrigatório',
      'Descricao é obrigatório',
      'Quantidade é obrigatório',
    ];

    for (const message of requiredMessages) {
      await expect(this.page.getByText(message, { exact: true })).toBeVisible();
    }
  }

  async submitProductWithoutName(imagePath: string): Promise<void> {
    await this.submitProductWithoutField('name', imagePath);
  }

  async submitProductWithoutPrice(imagePath: string): Promise<void> {
    await this.submitProductWithoutField('price', imagePath);
  }

  async submitProductWithoutDescription(imagePath: string): Promise<void> {
    await this.submitProductWithoutField('description', imagePath);
  }

  async submitProductWithoutQuantity(imagePath: string): Promise<void> {
    await this.submitProductWithoutField('quantity', imagePath);
  }

  async expectNameRequiredValidation(): Promise<void> {
    await expect(
      this.page.getByText('Nome é obrigatório', { exact: true })
    ).toBeVisible();
  }

  async expectPriceRequiredValidation(): Promise<void> {
    await expect(
      this.page.getByText('Preco é obrigatório', { exact: true })
    ).toBeVisible();
  }

  async expectDescriptionRequiredValidation(): Promise<void> {
    await expect(
      this.page.getByText('Descricao é obrigatório', { exact: true })
    ).toBeVisible();
  }

  async expectQuantityRequiredValidation(): Promise<void> {
    await expect(
      this.page.getByText('Quantidade é obrigatório', { exact: true })
    ).toBeVisible();
  }

  async expectPriceValidationMessage(): Promise<void> {
    await expect(
      this.page.getByText('Preco deve ser um número positivo', {
        exact: true,
      })
    ).toBeVisible();
  }

  async expectMaximumValueValidationMessage(input: Locator): Promise<void> {
    const validation = await input.evaluate((element: HTMLInputElement) => ({
      rangeOverflow: element.validity.rangeOverflow,
      customError: element.validity.customError,
      validationMessage: element.validationMessage,
      max: element.max,
    }));

    if (validation.rangeOverflow) {
      expect(validation.max).toBe(MAX_SAFE_INTEGER);
      expect(validation.validationMessage).not.toBe('');
      return;
    }

    if (validation.customError) {
      expect(validation.validationMessage).toContain(MAX_SAFE_INTEGER);
      return;
    }

    await expect(
      this.page.getByText(new RegExp(MAX_SAFE_INTEGER))
    ).toBeVisible();
  }

  async expectQuantityValidationMessage(): Promise<void> {
    const quantity = await this.quantityInput.inputValue();

    if (quantity === '0.5') {
      const validation = await this.quantityInput.evaluate(
        (element: HTMLInputElement) => ({
          stepMismatch: element.validity.stepMismatch,
          validationMessage: element.validationMessage,
        })
      );

      expect(validation.stepMismatch).toBe(true);
      expect(validation.validationMessage).not.toBe('');
      return;
    }

    if (quantity === '-1') {
      const validationMessage = this.page.getByRole('alert');

      await expect(validationMessage).toBeVisible();
      await expect(validationMessage).toContainText(/quantidade/i);
      return;
    }

    throw new Error(`Unexpected quantity value: ${quantity}`);
  }

  async submitProductWithoutImage(
    name: string,
    price: string,
    description: string,
    quantity: string
  ): Promise<void> {
    await this.nameInput.fill(name);
    await this.priceInput.fill(price);
    await this.descriptionInput.fill(description);
    await this.quantityInput.fill(quantity);

    await this.submitProductForm();
  }

  async expectProductInList(
    name: string,
    price: string,
    description: string,
    quantity: string
  ): Promise<void> {
    await this.expectProductListPage();

    const productRow = this.getProductRow(name);

    await expect(productRow).toBeVisible();
    await expect(productRow.locator('td').nth(0)).toHaveText(name);
    await expect(productRow.locator('td').nth(1)).toHaveText(price);
    await expect(productRow.locator('td').nth(2)).toHaveText(description);
    await expect(productRow.locator('td').nth(3)).toHaveText(quantity);
  }

  async expectProductNotInList(name: string): Promise<void> {
    await this.page.goto(UI_ROUTES.productList);

    await this.expectProductListPage();
    await expect(this.page.locator('tbody')).toBeVisible();

    await expect(
      this.getProductRow(name),
      `Product "${name}" should not exist in the product list`
    ).toHaveCount(0);
  }

  async expectOnlyOneProductInList(name: string): Promise<void> {
    await this.navigateToProductListFromNavigationMenu();
    await this.expectProductListPage();

    await expect(this.getProductRow(name)).toHaveCount(1);
  }

  async expectDuplicateProductError(): Promise<void> {
    await expect(
      this.page.getByText('Já existe produto com esse nome', {
        exact: true,
      })
    ).toBeVisible();
  }

  private async submitProductWithoutField(
    missingField: MissingProductField,
    imagePath: string
  ): Promise<void> {
    const productData = {
      name: `Test Product - Missing ${missingField} ${randomUUID()}`,
      price: '100',
      description: 'Product created during negative testing',
      quantity: '10',
    };

    if (missingField !== 'name') {
      await this.nameInput.fill(productData.name);
    }

    if (missingField !== 'price') {
      await this.priceInput.fill(productData.price);
    }

    if (missingField !== 'description') {
      await this.descriptionInput.fill(productData.description);
    }

    if (missingField !== 'quantity') {
      await this.quantityInput.fill(productData.quantity);
    }

    await this.imageInput.setInputFiles(imagePath);
    await this.submitProductForm();
  }

  private getProductRow(name: string): Locator {
    return this.page.locator('tbody tr').filter({
      has: this.page.getByText(name, { exact: true }),
    });
  }
}