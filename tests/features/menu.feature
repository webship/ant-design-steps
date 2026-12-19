@menu
Feature: Navigation menus
  A navigation menu is named by its aria-label; an entry is reached by its path, through the submenus on the way.

  Background:
    Given I am on "/#/sign-up"

  Scenario: The entries of the menus
    Then the "Main menu" navigation menu should list "Sign up, Pickers, Users, Windows, Feedback, Project tabs, Files, Settings"
    And the "Top menu" navigation menu should list "Home, Help"
    And "Sign up" should be the selected entry of the "Main menu" navigation menu

  Scenario: An entry of the first level
    When I choose "Users" in the "Main menu" navigation menu
    Then "Users" should be the selected entry of the "Main menu" navigation menu
    And "Sign up" should not be the selected entry of the "Main menu" navigation menu
    And I should see "Team members"

  Scenario: Submenus that open in place
    Then the "Settings" submenu of the "Main menu" navigation menu should be collapsed
    When I choose "Settings > Profile" in the "Main menu" navigation menu
    Then the "Settings" submenu of the "Main menu" navigation menu should be expanded
    And "Profile" should be the selected entry of the "Main menu" navigation menu
    And I should see "Your name and your picture."
    And "Settings > Billing" should be unavailable in the "Main menu" navigation menu
    And "Settings > Security" should not be unavailable in the "Main menu" navigation menu
    When I collapse the "Settings" submenu of the "Main menu" navigation menu
    Then the "Settings" submenu of the "Main menu" navigation menu should be collapsed
    When I expand the "Files" submenu of the "Main menu" navigation menu
    Then the "Files" submenu of the "Main menu" navigation menu should be expanded

  Scenario: A submenu that opens in a pop-up layer
    When I choose "Help > Documentation" in the "Top menu" navigation menu
    Then I should see "Documentation of the demo."
    And "Documentation" should be the selected entry of the "Top menu" navigation menu
