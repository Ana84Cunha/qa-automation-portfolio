# QA Automation Portfolio Project

UI and API test automation for the ServeRest application using **Playwright, TypeScript and Playwright-BDD (Gherkin)**.

This project demonstrates a structured approach to test automation, combining functional coverage, risk-based thinking, input validation and access control testing.

## Project Overview

The objective is to validate product management functionality through both the user interface and the API.

The tests cover successful operations, invalid input, boundary conditions and unauthorised access.

**Application under test:**
- Frontend: [ServeRest Frontend](https://front.serverest.dev)
- API: [ServeRest API](https://serverest.dev)

The application is a public, shared testing environment.

## Scope and Test Coverage

The current scope focuses on product registration and listing.

| Area | Coverage |
|---|---|
| UI | Login, navigation, product registration and listing |
| API | Authentication, product creation and retrieval |
| Input validation | Empty fields, invalid values and boundary conditions |
| Access control | Administrator, regular user and unauthenticated contexts |
| Data validation | Product information and duplicate names |

Product editing and deletion are outside the current scope.

## Technology Stack

- **Playwright:** Browser and API automation.
- **TypeScript:** Typed implementation.
- **Playwright-BDD:** Integration between Gherkin and Playwright.
- **Gherkin:** Behaviour-driven scenario descriptions.
- **dotenv:** Environment variable management.
- **Prettier:** Code formatting.

## Project Structure

```text
qa-automation-portfolio/
│
├── docs/
│   └── bug-report.md
│
├── features/
│   ├── api/
│   └── ui/
│
├── pages/
│   ├── LoginPage.ts
│   └── ProductsPage.ts
│
├── steps/
│   ├── api/
│   └── ui/
│
├── support/
├── test-data/
│   └── images/
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.ts
└── tsconfig.json
```

## Architecture and Design Decisions

The project follows a Behaviour-Driven Development approach, separating scenario descriptions from their implementation.

- **Features:** Describe expected behaviour using Gherkin.
- **Steps:** Connect Gherkin steps to Playwright actions and assertions.
- **Pages:** Apply the Page Object Model to centralise UI locators and actions.
- **Support:** Contains shared utilities, authentication and URL configuration.
- **Test data:** Stores resources used by the automated tests.

UI and API scenarios are organised separately to keep responsibilities clear and make future maintenance easier.

Dynamic product names are generated using Node.js `crypto.randomUUID()` to reduce data collisions in the shared environment.

## Test Design Approach

The project uses black-box testing techniques, focusing on observable application behaviour.

### Test Design Techniques

- **Equivalence Partitioning:** Representative valid and invalid input groups for product fields and authentication credentials.
- **Boundary Value Analysis:** Testing the maximum value observed as accepted (`9007199254740991`) and the immediately following value (`9007199254740992`) for price and quantity.
- **Error Guessing:** Investigating potential failure scenarios such as duplicate product names, missing images and unauthorised access to administrative pages.

### Additional Testing Coverage

- Positive and negative testing.
- UI end-to-end testing.
- API testing and HTTP response validation.
- Authentication and authorisation.
- Input validation.
- Data consistency.
- Duplicate product validation.

Test scenarios are designed to validate both expected functionality and potential risks.

## Setup and Installation

### Prerequisites

- Node.js 20 or later
- npm

### 1. Install dependencies

```bash
npm ci
```

### 2. Install the browser

```bash
npx playwright install chromium
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a template.

In PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the following variables:

```env
ADMIN_EMAIL=
ADMIN_PASSWORD=
NON_ADMIN_EMAIL=
NON_ADMIN_PASSWORD=
```

Use valid ServeRest accounts with administrator and regular-user permissions.

**Security:** The `.env` file contains credentials and is excluded from version control. Never commit actual credentials.

## Running the Tests

| Command | Description |
|---|---|
| `npm test` | Generates BDD tests and runs the standard suite, excluding `@known-issue` scenarios. |
| `npm run test:headed` | Runs tests with the browser visible. |
| `npm run test:ui` | Opens Playwright UI mode. |
| `npm run test:known-issues` | Runs scenarios tagged with `@known-issue`. |
| `npm run test:report` | Opens the Playwright HTML report. |
| `npx tsc --noEmit` | Validates TypeScript types. |

### Known Issues

Scenarios tagged with `@known-issue` reproduce observed application behaviours that require investigation or requirement clarification.

They are excluded from the standard test run to keep known application issues separate from the regular regression results.

The scenarios cover:
- Access to administrative product management pages through direct URL navigation by non-admin users.
- Product registration without an image, despite the image field being visually marked as mandatory.

The image requirement still needs confirmation from the product owner.

See the [Bug Report](docs/bug-report.md) for reproduction steps and details.

## Test Execution Results

The standard test suite contains 30 tests and most recently completed successfully with all 30 passing.

Scenarios tagged with `@known-issue` are excluded from the standard test run and executed separately.

These scenarios reproduce application behaviours that require investigation or further requirement clarification.

Execution results may vary because the application uses a public and shared testing environment.

## Risk-Based Thinking and Limitations

The test scenarios consider risks related to product data, input validation and access permissions.

Some limitations and opportunities for improvement have been identified:

- **Test data clean-up:** Products created by the tests remain in the shared environment. A future improvement would introduce safe setup and teardown mechanisms to manage test data without affecting other users.
- **Test accounts:** Execution depends on pre-existing administrator and regular-user accounts. Automated account provisioning could be introduced in an isolated test environment.
- **Browser coverage:** The current configuration uses Chromium. Firefox, WebKit and Microsoft Edge could be added through Playwright projects.
- **Parallel execution:** Worker configuration supports local parallel execution and a more controlled setup for a future CI environment.
- **Continuous Integration:** A CI/CD pipeline has not yet been implemented. Automated execution on code changes would be a valuable next step.
- **Access control:** UI tests identified that non-admin users can access administrative pages through direct URL navigation. API tests confirmed that product creation is rejected for non-admin users. No successful unauthorised product creation was demonstrated.

## Bug Reporting

Two behaviours identified during testing are documented in the [Bug Report](docs/bug-report.md):

- Administrative product management pages are accessible to non-admin users through direct URL navigation.
- The Image field is visually marked as mandatory, but product registration succeeds without an image. The business requirement still needs confirmation.

## AI Usage

AI tools were used as supporting assistance during test design, troubleshooting, code review and documentation.

Implementation decisions, test scenarios and results were reviewed and validated as part of the development process.

The purpose of this project is to demonstrate practical QA automation skills, critical thinking and continuous improvement.