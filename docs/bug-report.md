# Bug Report

- **Application under test:** ServeRest
- **Frontend:** https://front.serverest.dev
- **API:** https://serverest.dev
- **Feature:** Product management by an administrator

## Report Summary

| ID | Title | Category | Severity | Priority | Status |
|---|---|---|---|---|---|
| BR-01 | Non-admin user can access product management pages through direct URL navigation | Security – Access Control | Medium | Medium | Open |
| BR-02 | Image field is marked as mandatory, but product registration succeeds without an image | Functional – UI Validation | Low* | Low* | Open |

*BR-02 severity and priority are provisional, pending confirmation of the business requirements.*

---

## BR-01 – Non-admin user can access product management pages through direct URL navigation

- **Category:** Security – Access Control / Authorisation
- **Severity:** Medium
- **Priority:** Medium
- **Status:** Open

### Summary

A regular (non-admin) user can access administrative product management pages by manually entering their URLs in the browser.

The application displays the product registration form and the product list without redirecting the user or displaying an access denied message.

### Preconditions

- A non-admin user account exists.
- The user is authenticated in the application.

### Steps to Reproduce

1. Log in using the non-admin account.
2. In the browser address bar, navigate to:

   `https://front.serverest.dev/admin/cadastrarprodutos`

3. Observe that the product registration form is displayed.
4. Navigate to:

   `https://front.serverest.dev/admin/listarprodutos`

5. Observe that the product management list is displayed, including the Edit and Delete controls.

### Actual Result

Both administrative pages are accessible to the non-admin user.

The product registration form is displayed, and the product list is visible with Edit and Delete controls.

### Expected Result

Access to administrative product management pages should be restricted to users with the administrator role.

A non-admin user should be redirected to their home page or shown an access denied message.

### Impact

Administrative interfaces and product management information are exposed to users who do not have the administrator role.

This represents an access control risk and may allow unauthorised users to interact with administrative functionality.

### Severity Rationale – Why Medium and Not High?

- API testing confirmed that product creation by a non-admin user is rejected by the server.
- The demonstrated issue is exposure of the administrative interface and information, not a confirmed privilege escalation.
- If subsequent testing demonstrates that non-admin users can successfully execute administrative operations, severity should be reassessed.

### Limits of Verification

- The Edit and Delete controls were observed but not activated. Editing and deleting are outside the scope of this challenge, and the environment is public and shared. No changes to existing shared data were attempted.
- It has therefore not been demonstrated that a non-admin user can successfully edit or delete products.

### Recommendation

Enforce access restrictions on administrative pages in the frontend and, most importantly, validate the administrator role on the server for every administrative operation.

Frontend navigation restrictions must not replace server-side authorisation.

### Evidence

- Manual reproduction using a non-admin account.
- Automated UI scenario in `features/ui/products.feature`:
  - `Prevent a non-admin user from accessing the product registration page`.
  - `Prevent a non-admin user from accessing the product listing management page`.
- Automated API scenario in `features/api/products.feature` validating that product creation by a non-admin user is rejected.

---

## BR-02 – Image field is marked as mandatory, but product registration succeeds without an image

- **Category:** Functional – UI Validation
- **Severity:** Low – subject to confirmation of business requirements
- **Priority:** Low – pending requirements clarification
- **Status:** Open

### Summary

The Image field displays an asterisk (*), visually indicating that it is mandatory.

However, the application allows an administrator to submit the product registration form without selecting an image. The product is successfully created and displayed in the product list without an image.

### Preconditions

- An administrator is authenticated.
- The product registration page is accessible.

### Steps to Reproduce

1. Log in as an administrator.
2. Open the product registration page.
3. Fill in the product name, price, description and quantity with valid values.
4. Do not select an image.
5. Click the Register (`Cadastrar`) button.
6. Open the product list and search for the created product.

### Actual Result

The product is successfully created and displayed in the product list without an image.

### Expected Result

- If the image is mandatory, the application should prevent product registration when no image is selected and display an appropriate validation message.
- If the image is optional, the asterisk should be removed to avoid misleading users.

### Impact

The interface indicates a mandatory field, but the application does not enforce that indication.

This may confuse users and lead to products being created without information that users may consider mandatory.

### Important Note

The actual mandatory status of the image has not been confirmed through product documentation or with the Product Owner.

Until this requirement is clarified, this observation should be treated as a UI and behaviour inconsistency rather than a confirmed functional defect.

The severity and priority should be reassessed if the business requirement confirms that an image is mandatory.

### Evidence

- Manual reproduction using an administrator account.
- Automated UI scenario in `features/ui/products.feature`:
  - `Prevent product registration when the image is missing`.

The scenario is tagged with `@known-issue` and is executed separately from the standard regression suite.