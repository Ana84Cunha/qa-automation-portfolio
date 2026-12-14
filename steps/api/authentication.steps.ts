import { createBdd } from 'playwright-bdd';
import {
  APIRequestContext,
  APIResponse,
  expect,
} from '@playwright/test';
import { randomUUID } from 'node:crypto';

type AuthenticationWorld = {
  response?: APIResponse;
};

type LoginPayload = {
  email?: string;
  password?: string;
};

const { Given, When, Then } = createBdd();

const INVALID_CREDENTIALS_MESSAGE = 'Email e/ou senha inválidos';

function getAdminCredentials(): {
  email: string;
  password: string;
} {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email?.trim() || !password?.trim()) {
    throw new Error(
      'Administrator credentials are not configured in .env'
    );
  }

  return { email, password };
}

async function submitAuthenticationRequest(
  world: AuthenticationWorld,
  request: APIRequestContext,
  data: LoginPayload
): Promise<void> {
  world.response = await request.post('/login', { data });
}

function getAuthenticationResponse(
  world: AuthenticationWorld
): APIResponse {
  if (!world.response) {
    throw new Error(
      'Authentication response was not found for this scenario'
    );
  }

  return world.response;
}

Given('the administrator credentials are configured', async () => {
});

Given('the administrator email is configured', async () => {
  const email = process.env.ADMIN_EMAIL;

  expect(email?.trim()).toBeTruthy();
});

When(
  'the administrator requests an authentication token',
  async function (this: AuthenticationWorld, { request }) {
    const { email, password } = getAdminCredentials();

    await submitAuthenticationRequest(this, request, {
      email,
      password,
    });
  }
);

Then(
  'the response should contain a valid authentication token',
  async function (this: AuthenticationWorld) {
    const response = getAuthenticationResponse(this);

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    if (
      typeof responseBody !== 'object' ||
      responseBody === null ||
      !('authorization' in responseBody) ||
      typeof responseBody.authorization !== 'string' ||
      !responseBody.authorization.trim()
    ) {
      throw new Error(
        'Authentication response does not contain a valid token'
      );
    }
  }
);

When(
  'the administrator attempts to log in with an incorrect password',
  async function (this: AuthenticationWorld, { request }) {
    const { email, password } = getAdminCredentials();

    await submitAuthenticationRequest(this, request, {
      email,
      password: `${password}-invalid`,
    });
  }
);

When(
  'the user attempts to log in with an unregistered email',
  async function (this: AuthenticationWorld, { request }) {
    await submitAuthenticationRequest(this, request, {
      email: `unregistered-${randomUUID()}@example.com`,
      password: 'invalid-password',
    });
  }
);

When(
  'the user attempts to log in without credentials',
  async function (this: AuthenticationWorld, { request }) {
    await submitAuthenticationRequest(this, request, {});
  }
);

Then(
  'the response should contain a generic authentication error',
  async function (this: AuthenticationWorld) {
    const response = getAuthenticationResponse(this);

    const responseBody: unknown = await response.json();

    expect(responseBody).toHaveProperty(
      'message',
      INVALID_CREDENTIALS_MESSAGE
    );
  }
);
