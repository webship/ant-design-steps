@must-fail
Feature: Assertions that must fail
  Each scenario asserts what the test app is not, at its last step. tests/check-must-fail.js runs them and checks that
  each one fails with the message of its description and a hint, so that a step that would pass anywhere is caught.
  They change nothing the app keeps: every page starts from the same data when it loads.

  Scenario: A form item that is not there
    Fails with: The page shows no form item "Nickname".
    Given I am on "/#/sign-up"
    Then the "Nickname" form item should report no problem

  Scenario: A message the form item does not report
    Fails with: Expected the form item "User name" to report "The user name is taken.". It reports "Please enter a user name.".
    Given I am on "/#/sign-up"
    When I press "Register"
    Then the "User name" form item should report "The user name is taken."

  Scenario: A form item that reports a problem
    Fails with: Expected the form item "Email" to report no problem, but it reports "Please enter an email address.".
    Given I am on "/#/sign-up"
    When I press "Register"
    Then the "Email" form item should report no problem

  Scenario: A valid form item is not invalid
    Fails with: Expected the form item "Age" to be invalid, but it is not invalid.
    Given I am on "/#/sign-up"
    When I press "Register"
    Then the "Age" form item should be invalid

  Scenario: An item that is not required
    Fails with: Expected the form item "Website" to be required, but it is not required.
    Given I am on "/#/sign-up"
    Then the "Website" form item should be required

  Scenario: The count of invalid items
    Fails with: Expected the "Create an account" form to have no invalid items, but it has 7
    Given I am on "/#/sign-up"
    When I press "Register"
    Then the "Create an account" form should have no invalid items

  Scenario: An option a select box does not offer
    Fails with: Expected the "Fruit" select box to offer "Kiwi". It offers
    Given I am on "/#/pickers"
    Then the "Fruit" select box should offer "Kiwi"

  Scenario: Choosing an option that is not there
    Fails with: The "Fruit" select box offers no "Kiwi".
    Given I am on "/#/pickers"
    When I choose "Kiwi" in the "Fruit" select box

  Scenario: Choosing a disabled option
    Fails with: "Atlantis" is disabled in the "Country" select box.
    Given I am on "/#/sign-up"
    When I choose "Atlantis" in the "Country" select box

  Scenario: Another value is shown
    Fails with: Expected the "Fruit" select box to show "Apple", but it shows "Banana".
    Given I am on "/#/pickers"
    When I choose "Banana" in the "Fruit" select box
    Then the "Fruit" select box should show "Apple"

  Scenario: A path a cascading select does not have
    Fails with: The "Delivery address" cascading select offers no "Paris" under "Europe / Germany".
    Given I am on "/#/pickers"
    When I choose "Europe / Germany / Paris" in the "Delivery address" cascading select

  Scenario: A date picker that is empty
    Fails with: Expected the "Delivery date" date picker to show "2026-12-24", but it shows "".
    Given I am on "/#/pickers"
    Then the "Delivery date" date picker should show "2026-12-24"

  Scenario: A table that is not there
    Fails with: The page shows no table "Invoices".
    Given I am on "/#/users"
    Then the "Invoices" table should show 10 rows

  Scenario: A column a table does not have
    Fails with: The table "Team members" has no column "Email".
    Given I am on "/#/users"
    When I sort the "Team members" table by "Email"

  Scenario: A column that does not sort
    Fails with: The column "City" of the table "Team members" does not sort.
    Given I am on "/#/users"
    When I sort the "Team members" table by "City"

  Scenario: Another sort order
    Fails with: Expected the table "Team members" to be sorted by "Age" in descending order, but it is sorted by "Age" in ascending order.
    Given I am on "/#/users"
    When I sort the "Team members" table by "Age"
    Then the "Team members" table should be sorted by "Age" in descending order

  Scenario: Another count of rows
    Fails with: Expected the table "Team members" to show 25 rows, but it shows 10.
    Given I am on "/#/users"
    Then the "Team members" table should show 25 rows

  Scenario: A filter choice that is not there
    Fails with: The filter of the column "City" offers no "Paris".
    Given I am on "/#/users"
    When I filter the "City" column of the "Team members" table by "Paris"

  Scenario: Rows with another value
    Fails with: Expected every row of the table "Team members" to have "London" in the column "City", but the column reads
    Given I am on "/#/users"
    Then every row of the "Team members" table should have "London" in the "City" column

  Scenario: A row that is not on the page
    Fails with: Expected the table "Team members" to have a row with "Yara Hart" on its current page.
    Given I am on "/#/users"
    Then the "Team members" table should have a row with "Yara Hart"

  Scenario: A page the table does not have
    Fails with: The pagination of the table "Team members" shows no page 9.
    Given I am on "/#/users"
    When I go to page 9 of the "Team members" table

  Scenario: No previous page on the first page
    Fails with: The table "Team members" has no previous page: it is on page 1.
    Given I am on "/#/users"
    When I go to the previous page of the "Team members" table

  Scenario: A window that is not open
    Fails with: The "Edit profile" window is not open.
    Given I am on "/#/windows"
    Then the "Edit profile" window should be open

  Scenario: A drawer that stays open
    Fails with: Expected the "Filters" drawer not to be open, but it is.
    Given I am on "/#/windows"
    When I open the "Filters" drawer with the "Open filters" button
    Then the "Filters" drawer should not be open

  Scenario: A button a window does not have
    Fails with: The "Edit profile" window has no "Delete" button.
    Given I am on "/#/windows"
    When I open the "Edit profile" window with the "Edit profile" button
    And I press "Delete" in the "Edit profile" window

  Scenario: A question that is not asked
    Fails with: No question "Delete the project?" is asked.
    Given I am on "/#/windows"
    Then the question "Delete the project?" should be asked

  Scenario: An answer a question does not have
    Fails with: The question "Delete the project?" has no answer "Maybe".
    Given I am on "/#/windows"
    When I press "Delete project"
    And I answer "Maybe" to the question "Delete the project?"

  Scenario: A message of another type
    Fails with: Expected the error message "Changes saved" to pop up.
    Given I am on "/#/feedback"
    When I press "Show a success message"
    Then the error message "Changes saved" should pop up

  Scenario: A notice that stays does not go away
    Fails with: The notice "Backup failed" did not go away by itself.
    Given I am on "/#/feedback"
    When I press "Show a notice that stays"
    Then the notice "Backup failed" should go away by itself

  Scenario: Another current tab
    Fails with: Expected the "Billing" tab to be the current one; the current one is "General", "Draft 1".
    Given I am on "/#/tabs"
    Then the "Billing" tab should be the current one

  Scenario: An unavailable tab cannot be opened
    Fails with: The "Archive" tab is unavailable.
    Given I am on "/#/tabs"
    When I go to the "Archive" tab

  Scenario: A menu entry that is not there
    Fails with: The "Main menu" navigation menu has no entry "Settings > Privacy".
    Given I am on "/#/sign-up"
    When I choose "Settings > Privacy" in the "Main menu" navigation menu

  Scenario: An unavailable menu entry
    Fails with: "Billing" is unavailable in the "Main menu" navigation menu.
    Given I am on "/#/sign-up"
    When I choose "Settings > Billing" in the "Main menu" navigation menu

  Scenario: Another selected menu entry
    Fails with: Expected "Users" to be the selected entry of the "Main menu" navigation menu. Selected: "Sign up".
    Given I am on "/#/sign-up"
    Then "Users" should be the selected entry of the "Main menu" navigation menu

  Scenario: A file the app refuses is not uploaded
    Fails with: The upload list shows no file "picture.png".
    Given I am on "/#/upload"
    When I upload "picture.png" with the "Select files" button
    Then the file "picture.png" should be uploaded

  Scenario: A file that is not there
    Fails with: The file "missing.txt" was not found.
    Given I am on "/#/upload"
    When I upload "missing.txt" with the "Select files" button
