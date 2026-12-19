@table
Feature: Tables: sort, filter, search, pagination, selection and row actions
  The table "Team members" lists 25 users, ten a page. Every change here lives in the page only: a reload brings it back.

  Background:
    Given I am on "/#/users"

  Scenario: Pages of the table
    Then the "Team members" table should show 10 rows
    And the "Team members" table should be on page 1
    And the pagination of the "Team members" table should say "25 users"
    When I go to page 3 of the "Team members" table
    Then the "Team members" table should show 5 rows
    When I go to the previous page of the "Team members" table
    Then the "Team members" table should be on page 2
    When I go to the next page of the "Team members" table
    Then the "Team members" table should be on page 3
    When I show 5 rows per page in the "Team members" table
    Then the "Team members" table should show 5 rows

  Scenario: Sort by a column, both ways, and back to no order
    Then the "Team members" table should not be sorted
    When I sort the "Team members" table by "Age"
    Then the "Team members" table should be sorted by "Age" in ascending order
    And the "Age" column of the "Team members" table should start with "21, 25, 26"
    When I sort the "Team members" table by "Name" in descending order
    Then the "Team members" table should be sorted by "Name" in descending order
    And the "Name" column of the "Team members" table should start with "Yara Hart, Xavi Reed"

  Scenario: Filter a column by its choices, then reset the filter
    When I filter the "City" column of the "Team members" table by "London"
    Then the "City" column of the "Team members" table should be filtered
    And every row of the "Team members" table should have "London" in the "City" column
    And the "Team members" table should show 5 rows
    When I filter the "City" column of the "Team members" table by "Sydney"
    Then the "Team members" table should show 10 rows
    When I reset the filter of the "City" column of the "Team members" table
    Then the "City" column of the "Team members" table should not be filtered
    And the "Team members" table should show 10 rows

  Scenario: Search a column
    When I search the "Name" column of the "Team members" table for "lovelace"
    Then the "Name" column of the "Team members" table should be filtered
    And the "Team members" table should have a row with "Ada Lovelace"
    And the "Team members" table should not have a row with "Ben Stone"
    When I search the "Name" column of the "Team members" table for "nobody"
    Then the "Team members" table should show no rows

  Scenario: Select rows
    Then no rows of the "Team members" table should be selected
    When I select the rows of "Ada Lovelace, Ben Stone" in the "Team members" table
    Then 2 rows of the "Team members" table should be selected
    And I should see "2 selected"
    When I select every row of the page in the "Team members" table
    Then 10 rows of the "Team members" table should be selected

  Scenario: A row action asks first
    When I press "Delete" in the row of "Ada Lovelace" in the "Team members" table
    Then the question "Delete the user?" should be asked
    And the question "Delete the user?" should say "Ada Lovelace will be removed."
    When I answer "No" to the question "Delete the user?"
    Then the "Team members" table should have a row with "Ada Lovelace"
    When I press "Delete" in the row of "Ada Lovelace" in the "Team members" table
    And I answer "Yes" to the question "Delete the user?"
    Then the success message "Ada Lovelace was deleted" should pop up
    And the "Team members" table should not have a row with "Ada Lovelace"
    And the pagination of the "Team members" table should say "24 users"
