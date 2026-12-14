import { createBdd } from 'playwright-bdd';
import { LoginPage } from '../../pages/LoginPage';

const { Given, When, Then } = createBdd();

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

Given('I navigate to the login page', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
});

Then('the login page should be visible', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.expectLoginPageVisible();
});

When('I login with valid administrator credentials', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const { email, password } = getAdminCredentials();

  await loginPage.login(email, password);
});

Then(
  'I should be redirected to the administrator home page',
  async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.expectAdminHomePage();
  }
);