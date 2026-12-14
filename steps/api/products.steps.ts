import { createBdd } from 'playwright-bdd';
import {
  APIRequestContext,
  APIResponse,
  expect,
} from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  getAdminToken,
  getNonAdminToken,
} from '../../support/authentication';

type ProductData = {
  nome: string;
  preco: number;
  descricao: string;
  quantidade: number;
};

type ProductWorld = {
  adminToken?: string;
  nonAdminToken?: string;
  response?: APIResponse;
  productId?: string;
  productData?: ProductData;
};

const { Given, When, Then } = createBdd();

function createProductData(
  namePrefix: string,
  description: string,
  quantity = 5
): ProductData {
  return {
    nome: `${namePrefix} ${randomUUID()}`,
    preco: 100,
    descricao: description,
    quantidade: quantity,
  };
}

function getResponse(world: ProductWorld): APIResponse {
  if (!world.response) {
    throw new Error('API response was not found for this scenario');
  }

  return world.response;
}

function getAdminAuthorization(world: ProductWorld): string {
  if (!world.adminToken) {
    throw new Error('Administrator authentication is required');
  }

  return world.adminToken;
}

function getNonAdminAuthorization(world: ProductWorld): string {
  if (!world.nonAdminToken) {
    throw new Error('Regular user authentication is required');
  }

  return world.nonAdminToken;
}

function getProductData(world: ProductWorld): ProductData {
  if (!world.productData) {
    throw new Error('Product test data was not found for this scenario');
  }

  return world.productData;
}

function isRecord(data: unknown): data is Record<string, unknown> {
  return typeof data === 'object' && data !== null;
}

async function createProduct(
  request: APIRequestContext,
  token: string,
  productData: ProductData
): Promise<APIResponse> {
  return request.post('/produtos', {
    headers: {
      Authorization: token,
    },
    data: productData,
  });
}

async function getCreatedProductId(
  response: APIResponse
): Promise<string> {
  const responseBody: unknown = await response.json();

  if (
    !isRecord(responseBody) ||
    typeof responseBody._id !== 'string' ||
    !responseBody._id.trim()
  ) {
    throw new Error(
      'Product creation response does not contain a valid product ID'
    );
  }

  return responseBody._id;
}

// Administrator authentication

Given(
  'the administrator is authenticated',
  async function (this: ProductWorld, { request }) {
    this.adminToken = await getAdminToken(request);
  }
);

// Successful product creation

When(
  'the administrator creates a product with valid data',
  async function (this: ProductWorld, { request }) {
    this.productData = createProductData(
      'Produto QA',
      'Produto criado para testes automatizados de API',
      10
    );

    this.response = await createProduct(
      request,
      getAdminAuthorization(this),
      this.productData
    );
  }
);

Then(
  'the API should return status code {int}',
  async function (
    this: ProductWorld,
    {},
    statusCode: number
  ) {
    const response = getResponse(this);

    expect(response.status()).toBe(statusCode);
  }
);

Then(
  'the created product should contain the submitted information',
  async function (this: ProductWorld, { request }) {
    const creationResponse = getResponse(this);
    const productData = getProductData(this);

    const productId = await getCreatedProductId(creationResponse);

    this.productId = productId;

    const response = await request.get('/produtos', {
      params: {
        _id: productId,
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    if (!isRecord(responseBody) || !Array.isArray(responseBody.produtos)) {
      throw new Error('Product list response has an invalid structure');
    }

    expect(responseBody.produtos).toContainEqual(
      expect.objectContaining({
        _id: productId,
        ...productData,
      })
    );
  }
);

// Missing authentication token

When(
  'a product is submitted without an authentication token',
  async function (this: ProductWorld, { request }) {
    const productData = createProductData(
      'Produto sem token',
      'Teste de segurança'
    );

    this.response = await request.post('/produtos', {
      data: productData,
    });
  }
);

// Invalid authentication token

When(
  'a product is submitted with an invalid authentication token',
  async function (this: ProductWorld, { request }) {
    const productData = createProductData(
      'Produto token invalido',
      'Teste de segurança'
    );

    this.response = await request.post('/produtos', {
      headers: {
        Authorization: 'invalid-token',
      },
      data: productData,
    });
  }
);

// Regular user authentication

Given(
  'a regular user is authenticated',
  async function (this: ProductWorld, { request }) {
    this.nonAdminToken = await getNonAdminToken(request);
  }
);

// Authorization validation

When(
  'the user attempts to create a product',
  async function (this: ProductWorld, { request }) {
    const productData = createProductData(
      'Produto non-admin',
      'Teste de autorização'
    );

    this.response = await createProduct(
      request,
      getNonAdminAuthorization(this),
      productData
    );
  }
);

Then(
  'the API should reject the request',
  async function (this: ProductWorld) {
    const response = getResponse(this);

    expect([401, 403]).toContain(response.status());
  }
);

// Duplicate product validation

Given(
  'a product with the same name already exists',
  async function (this: ProductWorld, { request }) {
    if (!this.adminToken) {
      this.adminToken = await getAdminToken(request);
    }

    this.productData = createProductData(
      'Produto duplicado',
      'Teste de produto duplicado'
    );

    const response = await createProduct(
      request,
      getAdminAuthorization(this),
      this.productData
    );

    expect(response.status()).toBe(201);
  }
);

When(
  'the administrator attempts to create that product again',
  async function (this: ProductWorld, { request }) {
    this.response = await createProduct(
      request,
      getAdminAuthorization(this),
      getProductData(this)
    );
  }
);

Then(
  'the response should indicate that the product name already exists',
  async function (this: ProductWorld) {
    const response = getResponse(this);

    const responseBody: unknown = await response.json();

    if (!isRecord(responseBody) || typeof responseBody.message !== 'string') {
      throw new Error('Duplicate product response does not contain an error message');
    }

    expect(responseBody.message).toContain(
      'Já existe produto com esse nome'
    );
  }
);

// Product listing

When(
  'the user requests the product list',
  async function (this: ProductWorld, { request }) {
    this.response = await request.get('/produtos');
  }
);

Then(
  'the response should contain a list of products',
  async function (this: ProductWorld) {
    const response = getResponse(this);

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    if (!isRecord(responseBody) || !Array.isArray(responseBody.produtos)) {
      throw new Error('Product list response has an invalid structure');
    }

    expect(responseBody.produtos.length).toBeGreaterThan(0);
  }
);

Given(
  'the administrator has successfully created a product',
  async function (this: ProductWorld, { request }) {
    this.adminToken = await getAdminToken(request);

    this.productData = createProductData(
      'Produto QA listagem',
      'Produto para validar a listagem',
      8
    );

    const response = await createProduct(
      request,
      getAdminAuthorization(this),
      this.productData
    );

    expect(response.status()).toBe(201);

    this.productId = await getCreatedProductId(response);
  }
);

Then(
  'the response should contain the newly created product',
  async function (this: ProductWorld) {
    const response = getResponse(this);
    const productData = getProductData(this);

    const responseBody: unknown = await response.json();

    if (!isRecord(responseBody) || !Array.isArray(responseBody.produtos)) {
      throw new Error('Product list response has an invalid structure');
    }

    expect(responseBody.produtos).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          _id: this.productId,
          nome: productData.nome,
        }),
      ])
    );
  }
);