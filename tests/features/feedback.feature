@feedback
Feature: Pop-up messages and notices
  Messages show at the top for a few seconds; notices show in a corner, with a title and a text, some until closed.

  Background:
    Given I am on "/#/feedback"

  Scenario: Messages of each type go away by themselves
    Then no message should pop up
    When I press "Show a success message"
    Then the success message "Changes saved" should pop up
    And the message "Changes saved" should go away by itself
    When I press "Show an error message"
    Then the error message "The server did not answer" should pop up
    When I press "Show a warning message"
    Then the warning message "Your trial ends soon" should pop up

  Scenario: A loading message turns into its result
    When I press "Save the report"
    Then the loading message "Saving the report" should pop up
    And the success message "Report saved" should pop up

  Scenario: Notices
    When I press "Show a notice"
    Then the info notice "New comment" should pop up saying "Ada commented on your post."
    And the notice "New comment" should go away by itself
    When I press "Show a notice that stays"
    Then the error notice "Backup failed" should pop up saying "The disk is full."
    And the notice "Backup failed" should stay until it is closed
    When I close the notice "Backup failed"
    Then I should not see "The disk is full."

  Scenario: A notice with a button
    When I press "Show a notice with a button"
    Then the notice "Invitation" should pop up saying "Ben invited you to the project."
    When I press "Accept" in the notice "Invitation"
    Then the success message "Invitation accepted" should pop up
