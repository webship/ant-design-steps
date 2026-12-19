@pickers
Feature: Select boxes, cascading selects and pickers
  Choices are made the way a person makes them: in the list a field opens, in the calendar, or by typing a date.

  Background:
    Given I am on "/#/pickers"

  Scenario: Choose one value, search, clear
    Then the "Fruit" select box should be empty
    When I choose "Banana" in the "Fruit" select box
    Then the "Fruit" select box should show "Banana"
    When I search "an" in the "Fruit" select box
    Then the "Fruit" select box should offer "Mango"
    And the "Fruit" select box should not offer "Apple"
    When I search "zzz" in the "Fruit" select box
    Then the "Fruit" select box should offer nothing
    When I choose "Cherry" in the "Fruit" select box
    Then the "Fruit" select box should show "Cherry"
    When I clear the "Fruit" select box
    Then the "Fruit" select box should be empty

  Scenario: Choose several values and remove one
    When I choose "Design, Research, Support" in the "Teams" select box
    Then the "Teams" select box should show "Design, Research, Support"
    When I remove "Research" from the "Teams" select box
    Then the "Teams" select box should show "Design, Support"

  Scenario: A cascading select, level by level
    Then "Antarctica" should be disabled in the "Delivery address" cascading select
    And "Europe / Germany" should not be disabled in the "Delivery address" cascading select
    When I choose "Europe / Germany / Berlin" in the "Delivery address" cascading select
    Then the "Delivery address" cascading select should show "Europe / Germany / Berlin"
    When I clear the "Delivery address" cascading select
    Then the "Delivery address" cascading select should be empty

  Scenario: Dates and times, typed or picked in the calendar
    When I set the "Delivery date" date picker to "2026-12-24"
    Then the "Delivery date" date picker should show "2026-12-24"
    When I pick the day "2027-02-14" in the calendar of the "Delivery date" date picker
    Then the "Delivery date" date picker should show "2027-02-14"
    When I pick the day "2026-11-30" in the calendar of the "Delivery date" date picker
    Then the "Delivery date" date picker should show "2026-11-30"
    When I set the "Trip dates" date range picker to "2026-12-24" and "2026-12-31"
    Then the "Trip dates" date range picker should show "2026-12-24 to 2026-12-31"
    When I set the "Meeting time" time picker to "09:30"
    Then the "Meeting time" time picker should show "09:30"
    When I clear the "Delivery date" date picker
    Then the "Delivery date" date picker should be empty

  Scenario: An option that cannot be chosen
    Given I am on "/#/sign-up"
    Then "Atlantis" should be disabled in the "Country" select box
    And "Jordan" should not be disabled in the "Country" select box
