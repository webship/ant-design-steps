@windows
Feature: Windows, drawers and questions
  A window and a drawer are named by their title; a question is named by what it asks.

  Background:
    Given I am on "/#/windows"

  Scenario: A window with a form of its own
    When I open the "Edit profile" window with the "Edit profile" button
    Then the focus should be in the "Edit profile" window
    When I enter "" in the "Full name" form item
    And I press "Save" in the "Edit profile" window
    Then the "Full name" form item should report "Please enter a name."
    And the "Edit profile" window should read "Please enter a name."
    When I enter "Grace Hopper" in the "Full name" form item
    And I press "Save" in the "Edit profile" window
    Then the "Edit profile" window should not be open
    And the success message "Profile saved" should pop up
    And I should see "Owner: Grace Hopper"

  Scenario: Three ways to close a window or a drawer
    When I open the "Edit profile" window with the "Edit profile" button
    And I close the "Edit profile" window
    Then the "Edit profile" window should not be open
    When I open the "Edit profile" window with the "Edit profile" button
    And I close the "Edit profile" window with Escape
    Then the "Edit profile" window should not be open
    When I open the "Filters" drawer with the "Open filters" button
    Then the "Filters" drawer should read "Filters narrow the list of projects."
    When I close the "Filters" drawer with a click outside it
    Then the "Filters" drawer should not be open

  Scenario: A drawer with its own button
    When I open the "Filters" drawer with the "Open filters" button
    And I choose "Published" in the "Status" select box
    And I press "Apply" in the "Filters" drawer
    Then the "Filters" drawer should not be open
    And the message "Filters applied" should pop up

  Scenario: A question in a window
    When I press "Delete project"
    Then the question "Delete the project?" should be asked
    And the question "Delete the project?" should say "The project and its files will be removed."
    When I answer "Keep it" to the question "Delete the project?"
    Then the question "Delete the project?" should not be asked
    And I should see "Status: Draft"
    When I press "Delete project"
    And I answer "Delete" to the question "Delete the project?"
    Then the info message "Project deleted" should pop up
    And I should see "Status: Deleted"

  Scenario: A question next to its button
    When I press "Archive"
    Then the question "Archive this project?" should be asked
    When I answer "Yes" to the question "Archive this project?"
    Then the success message "Project archived" should pop up
    And I should see "Status: Archived"
