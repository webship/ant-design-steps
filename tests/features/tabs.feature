@tabs
Feature: Tabs
  A tab is found by its label; its content is the panel it controls.

  Background:
    Given I am on "/#/tabs"

  Scenario: Move between tabs
    Then the tab bar of "General" should list "General, Billing, Members, Archive"
    And the "General" tab should be the current one
    And the content of the "General" tab should read "The name and the description of the project."
    When I go to the "Billing" tab
    Then the "Billing" tab should be the current one
    And the "General" tab should not be the current one
    And the content of the "Billing" tab should read "The plan is free."
    And the "Archive" tab should be unavailable
    And the "Members" tab should not be unavailable

  Scenario: Tabs that are added and closed
    Then the tab bar of "Draft 1" should list "Draft 1, Draft 2"
    When I add a tab to the tab bar of "Draft 1"
    Then the tab bar of "Draft 1" should list "Draft 1, Draft 2, Draft 3"
    And the "Draft 3" tab should be the current one
    And the content of the "Draft 3" tab should read "Draft 3 is empty."
    When I close the "Draft 1" tab
    Then the tab bar of "Draft 2" should list "Draft 2, Draft 3"
