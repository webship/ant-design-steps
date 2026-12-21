# Changelog

## 2.0.1 (2026-12-21)

- Every wait follows the webship-js steps standard (#3): the checks wait with webship-js's `eventually` instead of a
  loop with a pause, every length comes from `waitBudget` (`worldParameters.timeouts.lookup`, `.step` and `.page`)
  instead of times written in the code, clicks and fields go through `clickLocator` and `fillLocator`, and no error is
  swallowed. "should stay until it is closed" watches the notice with webship-js's `waitOut` for
  `worldParameters.ui.noticeTime` (5 seconds by default). Every step phrase is unchanged.

## 2.0.0

- First release: steps for form items (typing by label, the errors, warnings and help text under a field, invalid and
  required items, a whole form), select boxes (one value or several, search, options offered and disabled, clear,
  remove), cascading selects, date, time and date range pickers (typed, or a day picked in the calendar), tables (sort,
  the filter menu and search of a column, rows and column values, a row's button, row selection, pagination, rows per
  page, the total), windows and drawers (open, read, a button, three ways to close, the focus), the questions an app asks
  before an action, pop-up messages and notices, tabs (current, unavailable, content, added and closed), navigation
  menus (entries by path through submenus, the selected entry, submenus, unavailable entries) and uploads (the file
  chooser of a button or a drop area, the upload list), all found by roles and labels and waited on through the
  components' own states; a test app of our own with a DDEV build script (or this machine's Node.js), features,
  must-fail checks and CI on Node.js 24 and 26.
