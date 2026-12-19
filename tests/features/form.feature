@form
Feature: Form items and their validation
  A form reports what each field needs under the field, and marks the field as invalid until its value passes.

  Background:
    Given I am on "/#/sign-up"

  Scenario: An empty form reports every required item
    When I press "Register"
    Then the "Create an account" form should have 7 invalid items
    And the "User name" form item should report "Please enter a user name."
    And the "User name" form item should be invalid
    And the "Email" form item should report "Please enter an email address."
    And the "Password" form item should report "Please enter a password."
    And the "Country" form item should report "Please choose a country."
    And the "Birthday" form item should report "Please choose a date."
    And the "I accept the terms" form item should report "Please accept the terms."
    And the "Age" form item should report no problem
    And the "Age" form item should not be invalid

  Scenario: Required marks and help texts
    Then the "User name" form item should be required
    And the "Email" form item should be required
    And the "Age" form item should not be required
    And the "User name" form item should have the help text "Three letters or more."

  Scenario: Rules on the values: length, address, range, matching passwords
    When I enter "ad" in the "User name" form item
    Then the "User name" form item should report "The user name needs at least 3 characters."
    When I enter "not-an-address" in the "Email" form item
    Then the "Email" form item should report "This is not a valid email address."
    When I enter "17" in the "Age" form item
    Then the "Age" form item should report "The age must be between 18 and 120."
    When I enter "Correct.Horse.42" in the "Password" form item
    And I enter "Correct.Horse.4" in the "Confirm password" form item
    Then the "Confirm password" form item should report "The two passwords do not match."
    When I enter "Correct.Horse.42" in the "Confirm password" form item
    Then the "Confirm password" form item should report no problem
    And the "Confirm password" form item should not be invalid

  Scenario: A warning does not stop the form
    When I enter "my site" in the "Website" form item
    Then the "Website" form item should warn "This does not look like a web address."
    And the "Website" form item should not be invalid

  Scenario: A valid form is sent
    When I enter "ada" in the "User name" form item
    And I enter "ada@example.com" in the "Email" form item
    And I enter "Correct.Horse.42" in the "Password" form item
    And I enter "Correct.Horse.42" in the "Confirm password" form item
    And I choose "Jordan" in the "Country" select box
    And I choose "Asia / Jordan / Amman" in the "Place of residence" cascading select
    And I set the "Birthday" date picker to "1990-05-17"
    And I check "I accept the terms"
    And I press "Register"
    Then the success message "Registered as ada" should pop up
    And the "Create an account" form should have no invalid items

  Scenario: Reset empties the form and its messages
    When I press "Register"
    Then the "User name" form item should be invalid
    When I press "Reset"
    Then the "Create an account" form should have no invalid items
    And the "User name" form item should report no problem
