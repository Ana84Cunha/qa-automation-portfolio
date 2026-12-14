Feature: Product management UI

  # Navigation

  Scenario: Navigate to product registration from the dashboard
    Given I am logged in as an administrator
    When I select the product registration option from the dashboard
    Then I should be redirected to the product registration page

  Scenario: Navigate to product registration from the navigation menu
    Given I am logged in as an administrator
    When I select Cadastrar Produtos from the navigation menu
    Then I should be redirected to the product registration page

  Scenario: Navigate to product listing from the navigation menu
    Given I am logged in as an administrator
    When I select Listar Produtos from the navigation menu
    Then I should be redirected to the product list

  # Positive testing

  @smoke
  Scenario: Successfully register a product
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with valid information and an image
    Then I should be redirected to the product list
    And the newly created product should be displayed with the submitted information

  # Required field validation

  @negative
  Scenario: Prevent product registration when required fields are empty
    Given I am logged in as an administrator
    And I am on the product registration page
    When I submit the product form without filling in any fields
    Then I should remain on the product registration page
    And validation should be triggered for the required fields

  @negative
  Scenario: Prevent product registration when the name is empty
    Given I am logged in as an administrator
    And I am on the product registration page
    When I submit the product form without a name
    Then I should remain on the product registration page
    And the name field should indicate that it is required

  @negative
  Scenario: Prevent product registration when the price is empty
    Given I am logged in as an administrator
    And I am on the product registration page
    When I submit the product form without a price
    Then I should remain on the product registration page
    And the price field should indicate that it is required

  @negative
  Scenario: Prevent product registration when the description is empty
    Given I am logged in as an administrator
    And I am on the product registration page
    When I submit the product form without a description
    Then I should remain on the product registration page
    And the description field should indicate that it is required

  @negative
  Scenario: Prevent product registration when the quantity is empty
    Given I am logged in as an administrator
    And I am on the product registration page
    When I submit the product form without a quantity
    Then I should remain on the product registration page
    And the quantity field should indicate that it is required

  # Invalid values

  @negative
  Scenario: Prevent product registration with a zero price
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with a price of "0"
    Then I should remain on the product registration page
    And the price validation message should be displayed

  @negative
  Scenario: Prevent product registration with a negative quantity
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with a quantity of "-1"
    Then I should remain on the product registration page
    And the quantity validation message should be displayed

  @negative
  Scenario: Prevent product registration with a decimal quantity
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with a quantity of "0.5"
    Then I should remain on the product registration page
    And the quantity validation message should be displayed

  # Boundary value analysis

  @boundary
  Scenario: Successfully register a product with the maximum supported price
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with a price of "9007199254740991"
    Then the product should be present in the product list

  @boundary
  Scenario: Prevent product registration with a price above the maximum
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with a price of "9007199254740992"
    Then the maximum price validation message should be displayed
    And the product should not be present in the product list

  @boundary
  Scenario: Successfully register a product with the maximum supported quantity
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with a quantity of "9007199254740991"
    Then the product should be present in the product list

  @boundary
  Scenario: Prevent product registration with a quantity above the maximum
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with a quantity of "9007199254740992"
    Then the maximum quantity validation message should be displayed
    And the product should not be present in the product list

  # Image validation - known issue

  @known-issue
  Scenario: Prevent product registration when the image is missing
    Given I am logged in as an administrator
    And I am on the product registration page
    When I register a product with valid information but without an image
    Then the product should not be present in the product list

  # Duplicate product validation

  @negative
  Scenario: Prevent product registration with an existing name
    Given I am logged in as an administrator
    And a product with a unique name already exists
    When I attempt to register another product with the same name
    Then the duplicate product error message should be displayed
    And only one product with that name should exist in the product list

  # Security - known issues

  @known-issue @security
  Scenario: Prevent a non-admin user from accessing the product registration page
    Given I am logged in as a non-admin user
    When I navigate directly to the product registration page
    Then I should be redirected to the non-admin user home page

  @known-issue @security
  Scenario: Prevent a non-admin user from accessing the product listing management page
    Given I am logged in as a non-admin user
    When I navigate directly to the product listing page
    Then I should be redirected to the non-admin user home page