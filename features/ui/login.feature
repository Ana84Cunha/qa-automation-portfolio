Feature: Administrator login UI

  @smoke
  Scenario: Display the login page
    Given I navigate to the login page
    Then the login page should be visible

  @smoke
  Scenario: Successfully login as an administrator
    Given I navigate to the login page
    When I login with valid administrator credentials
    Then I should be redirected to the administrator home page