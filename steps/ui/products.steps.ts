import { createBdd } from 'playwright-bdd';
import { Page } from '@playwright/test';
import path from 'path';
import { randomUUID } from 'crypto';

import { LoginPage } from '../../pages/LoginPage';
import { ProductsPage } from '../../pages/ProductsPage';

const { Given, When, Then } = createBdd();

// -----------------------------------------------------------------------------
// Test data
// -----------------------------------------------------------------------------

interface ProductTestData {
  name: string;
  price: string;
  description: string;
  quantity: string;
}

const productDataByPage = new WeakMap<Page, ProductTestData>();

const imagePath = path.resolve(
  process.cwd(),
  'test-data/images/product-test.svg'
);

function createProductData(
  overrides: Partial<ProductTestData> = {}
): ProductTestData {
  return {
    name: `Test Product ${randomUUID()}`,
    price: '100',
    description: 'Product created during automated testing',
    quantity: '10',
    ...overrides,
  };
}

function getProductData(page: Page): ProductTestData {
  const productData = productDataByPage.get(page);

  if (!productData) {
    throw new Error('Product test data was not found for this scenario');
  }

  return productData;
}

async function registerProduct(
  page: Page,
  productData: ProductTestData
) {
  const productsPage = new ProductsPage(page);

  productDataByPage.set(page, productData);

  await productsPage.fillProductForm(
    productData.name,
    productData.price,
    productData.description,
    productData.quantity,
    imagePath
  );

  await productsPage.submitProductForm();
}

// -----------------------------------------------------------------------------
// Administrator authentication
// -----------------------------------------------------------------------------

Given('I am logged in as an administrator', async ({ page }) => {
  const loginPage = new LoginPage(page);

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Administrator credentials are not configured in .env');
  }

  await loginPage.navigate();
  await loginPage.login(email, password);
  await loginPage.expectAdminHomePage();
});

// -----------------------------------------------------------------------------
// Non-admin authentication
// -----------------------------------------------------------------------------

Given('I am logged in as a non-admin user', async ({ page }) => {
  const loginPage = new LoginPage(page);

  const email = process.env.NON_ADMIN_EMAIL;
  const password = process.env.NON_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Non-admin credentials are not configured in .env');
  }

  await loginPage.navigate();
  await loginPage.login(email, password);
  await loginPage.expectNonAdminHomePage();
});

// -----------------------------------------------------------------------------
// Product registration navigation
// -----------------------------------------------------------------------------

When(
  'I select the product registration option from the dashboard',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigateFromDashboard();
  }
);

When(
  'I select Cadastrar Produtos from the navigation menu',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigateFromNavigationMenu();
  }
);

Then(
  'I should be redirected to the product registration page',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectProductRegistrationPage();
  }
);

// -----------------------------------------------------------------------------
// Product listing navigation
// -----------------------------------------------------------------------------

When(
  'I select Listar Produtos from the navigation menu',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigateToProductListFromNavigationMenu();
  }
);

Then('I should be redirected to the product list', async ({ page }) => {
  const productsPage = new ProductsPage(page);
  await productsPage.expectProductListPage();
});

// -----------------------------------------------------------------------------
// Product registration page
// -----------------------------------------------------------------------------

Given('I am on the product registration page', async ({ page }) => {
  const productsPage = new ProductsPage(page);

  await productsPage.navigateFromDashboard();
  await productsPage.expectProductRegistrationPage();
});

// -----------------------------------------------------------------------------
// Positive product registration
// -----------------------------------------------------------------------------

When(
  'I register a product with valid information and an image',
  async ({ page }) => {
    const productData = createProductData();

    await registerProduct(page, productData);
  }
);

Then(
  'the newly created product should be displayed with the submitted information',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const productData = getProductData(page);

    await productsPage.expectProductInList(
      productData.name,
      productData.price,
      productData.description,
      productData.quantity
    );
  }
);

// -----------------------------------------------------------------------------
// Required field validation
// -----------------------------------------------------------------------------

When(
  'I submit the product form without filling in any fields',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.submitEmptyProductForm();
  }
);

Then(
  'I should remain on the product registration page',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectProductRegistrationPage();
  }
);

Then(
  'validation should be triggered for the required fields',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectRequiredFieldsInvalid();
  }
);

When(
  'I submit the product form without a name',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.submitProductWithoutName(imagePath);
  }
);

Then(
  'the name field should indicate that it is required',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectNameRequiredValidation();
  }
);

When(
  'I submit the product form without a price',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.submitProductWithoutPrice(imagePath);
  }
);

Then(
  'the price field should indicate that it is required',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectPriceRequiredValidation();
  }
);

When(
  'I submit the product form without a description',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.submitProductWithoutDescription(imagePath);
  }
);

Then(
  'the description field should indicate that it is required',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectDescriptionRequiredValidation();
  }
);

When(
  'I submit the product form without a quantity',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.submitProductWithoutQuantity(imagePath);
  }
);

Then(
  'the quantity field should indicate that it is required',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectQuantityRequiredValidation();
  }
);

// -----------------------------------------------------------------------------
// Price validation
// -----------------------------------------------------------------------------

When(
  'I register a product with a price of {string}',
  async ({ page }, price: string) => {
    const productData = createProductData({ price });

    await registerProduct(page, productData);
  }
);

Then(
  'the price validation message should be displayed',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectPriceValidationMessage();
  }
);

Then(
  'the maximum price validation message should be displayed',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);

    await productsPage.expectMaximumValueValidationMessage(
      productsPage.priceInput
    );
  }
);

// -----------------------------------------------------------------------------
// Quantity validation
// -----------------------------------------------------------------------------

When(
  'I register a product with a quantity of {string}',
  async ({ page }, quantity: string) => {
    const productData = createProductData({ quantity });

    await registerProduct(page, productData);
  }
);

Then(
  'the quantity validation message should be displayed',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectQuantityValidationMessage();
  }
);

Then(
  'the maximum quantity validation message should be displayed',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);

    await productsPage.expectMaximumValueValidationMessage(
      productsPage.quantityInput
    );
  }
);

// -----------------------------------------------------------------------------
// Product persistence validation
// -----------------------------------------------------------------------------

Then(
  'the product should be present in the product list',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const productData = getProductData(page);

    // Verify that all submitted product information was persisted.
    await productsPage.expectProductInList(
      productData.name,
      productData.price,
      productData.description,
      productData.quantity
    );
  }
);

Then(
  'the product should not be present in the product list',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const productData = getProductData(page);

    await productsPage.expectProductNotInList(productData.name);
  }
);

// -----------------------------------------------------------------------------
// Image validation - known issue
// -----------------------------------------------------------------------------

When(
  'I register a product with valid information but without an image',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);

    const productData = createProductData({
      name: `Test Product Without Image ${randomUUID()}`,
      description: 'Product registration attempt without an image',
      quantity: '5',
    });

    productDataByPage.set(page, productData);

    await productsPage.submitProductWithoutImage(
      productData.name,
      productData.price,
      productData.description,
      productData.quantity
    );
  }
);

// -----------------------------------------------------------------------------
// Duplicate product validation
// -----------------------------------------------------------------------------

Given(
  'a product with a unique name already exists',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);

    const productData = createProductData({
      name: `Duplicate Test Product ${randomUUID()}`,
      description: 'Original product created for duplicate testing',
    });

    await productsPage.navigateFromDashboard();
    await productsPage.expectProductRegistrationPage();

    await registerProduct(page, productData);

    await productsPage.expectProductInList(
      productData.name,
      productData.price,
      productData.description,
      productData.quantity
    );
  }
);

When(
  'I attempt to register another product with the same name',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const productData = getProductData(page);

    await productsPage.navigateFromNavigationMenu();
    await productsPage.expectProductRegistrationPage();

    await registerProduct(page, productData);
  }
);

Then(
  'the duplicate product error message should be displayed',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.expectDuplicateProductError();
  }
);

Then(
  'only one product with that name should exist in the product list',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const productData = getProductData(page);

    await productsPage.expectOnlyOneProductInList(productData.name);
  }
);

// -----------------------------------------------------------------------------
// Security - direct URL access by non-admin users
// -----------------------------------------------------------------------------

When(
  'I navigate directly to the product registration page',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigateDirectlyToProductRegistrationPage();
  }
);

When(
  'I navigate directly to the product listing page',
  async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigateDirectlyToProductListPage();
  }
);

Then(
  'I should be redirected to the non-admin user home page',
  async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.expectNonAdminHomePage();
  }
);