@upload
Feature: Uploads
  Files are chosen with the upload button or the drop area; the list under them shows how each upload ended.
  The test app's server keeps nothing, and refuses a file with "fail" in its name.

  Background:
    Given I am on "/#/upload"

  Scenario: Upload files with the button, then remove one
    Then the upload list should hold no files
    When I upload "notes.txt, report.pdf" with the "Select files" button
    Then the file "notes.txt" should be uploaded
    And the file "report.pdf" should be uploaded
    And the success message "notes.txt uploaded" should pop up
    And the upload list should hold 2 files
    When I remove the file "notes.txt" from the upload list
    Then the file "notes.txt" should not be in the upload list
    And the upload list should hold 1 file

  Scenario: The app refuses a file before the upload
    When I upload "picture.png" with the "Select files" button
    Then the error message "picture.png is not a text or PDF file" should pop up
    And the file "picture.png" should not be in the upload list

  Scenario: Upload with the drop area
    When I upload "report.pdf" with the "Click or drag files here to upload" drop area
    Then the file "report.pdf" should be uploaded

  @js-off
  Scenario: The server refuses a file
    When I upload "fail-notes.txt" with the "Select files" button
    Then the file "fail-notes.txt" should have failed to upload
    And the error message "fail-notes.txt could not be uploaded" should pop up
