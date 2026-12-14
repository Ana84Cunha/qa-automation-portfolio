Feature: Administrator authentication API

  @smoke
  Scenario: Successfully authenticate as an administrator
    Given the administrator credentials are configured
    When the administrator requests an authentication token
    Then the API should return status code 200
    And the response should contain a valid authentication token

  @security
  Scenario: Reject login with an invalid password
    Given the administrator email is configured
    When the administrator attempts to log in with an incorrect password
    Then the API should return status code 401
    And the response should contain a generic authentication error

  @security
  Scenario: Reject login with an unregistered email
    When the user attempts to log in with an unregistered email
    Then the API should return status code 401
    And the response should contain a generic authentication error

  @security
  Scenario: Reject login with missing credentials
    When the user attempts to log in without credentials
    Then the API should return status code 400