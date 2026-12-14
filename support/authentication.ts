import { expect, APIRequestContext } from '@playwright/test';

type LoginResponse = {
  authorization: string;
};

function isLoginResponse(data: unknown): data is LoginResponse {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const authorization = (data as Record<string, unknown>).authorization;

  return (
    typeof authorization === 'string' &&
    authorization.trim().length > 0
  );
}

async function getToken(
  request: APIRequestContext,
  email: string | undefined,
  password: string | undefined,
  userType: string,
): Promise<string> {
  if (!email?.trim() || !password) {
    throw new Error(
      `${userType} credentials are missing from the .env file.`,
    );
  }

  const response = await request.post('/login', {
    data: { email, password },
  });

  expect(
    response.status(),
    `Authentication failed for ${userType}.`,
  ).toBe(200);

  const responseBody: unknown = await response.json();

  if (!isLoginResponse(responseBody)) {
    throw new Error(
      `Authentication response for ${userType} does not contain a valid authorization token.`,
    );
  }

  return responseBody.authorization;
}

export async function getAdminToken(
  request: APIRequestContext,
): Promise<string> {
  return getToken(
    request,
    process.env.ADMIN_EMAIL,
    process.env.ADMIN_PASSWORD,
    'Administrator',
  );
}

export async function getNonAdminToken(
  request: APIRequestContext,
): Promise<string> {
  return getToken(
    request,
    process.env.NON_ADMIN_EMAIL,
    process.env.NON_ADMIN_PASSWORD,
    'Regular user',
  );
}