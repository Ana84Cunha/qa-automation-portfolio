Feature: Product management API

  As an API consumer
  I want to create and retrieve products
  So that product information is correctly managed

  @smoke
  Scenario: Successfully create a product
    Given the administrator is authenticated
    When the administrator creates a product with valid data
    Then the API should return status code 201
    And the created product should contain the submitted information

  @security
  Scenario: Reject product creation without an authentication token
    When a product is submitted without an authentication token
    Then the API should return status code 401

  @security
  Scenario: Reject product creation with an invalid authentication token
    When a product is submitted with an invalid authentication token
    Then the API should return status code 401

  @security
  Scenario: Prevent product creation by a non-admin user
    Given a regular user is authenticated
    When the user attempts to create a product
    Then the API should reject the request

  Scenario: Reject product creation with a duplicate name
    Given the administrator is authenticated
    And a product with the same name already exists
    When the administrator attempts to create that product again
    Then the API should return status code 400
    And the response should indicate that the product name already exists

  Scenario: Retrieve the list of products
    When the user requests the product list
    Then the API should return status code 200
    And the response should contain a list of products

  Scenario: Verify that a newly created product appears in the product list
    Given the administrator has successfully created a product
    When the user requests the product list
    Then the response should contain the newly created product
