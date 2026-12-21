<p align="center"><img src="https://raw.githubusercontent.com/webship/ant-design-steps/2.0.x/assets/logo.svg" alt="Ant Design logo" width="160"></p>

# ant-design-steps

[![Test](https://github.com/webship/ant-design-steps/actions/workflows/test.yml/badge.svg)](https://github.com/webship/ant-design-steps/actions/workflows/test.yml)

<!-- links:start -->
**Links:** [npm](https://www.npmjs.com/package/@webship-js/ant-design-steps) · [GitHub](https://github.com/webship/ant-design-steps) · [Issues](https://github.com/webship/ant-design-steps/issues) · [Changelog](https://github.com/webship/ant-design-steps/blob/2.0.x/CHANGELOG.md) · [Webship-js](https://webship.co/docs/webship-js/2.0.x)
<!-- links:end -->

Cucumber step definitions for testing apps built with the Ant Design component set, with
[webship-js](https://webship.co/docs/webship-js/2.0.x), a BDD browser automation harness built on Playwright and
Cucumber-js. Many admin and back-office apps are made of the same components, whatever the app does, so the pack
covers them:

- **form items**: typing in a field found by its label, and what the form item reports under it (its error messages,
  its warnings, its help text, whether it is invalid or required), one item at a time or for a whole form;
- **select boxes**: one value or several, the search, the options offered and disabled, clearing, removing a value;
- **cascading selects**: a path chosen level by level ("Europe / Germany / Berlin"), and the entries that are disabled;
- **date, time and date range pickers**: a value typed the way the field shows it, or a day picked in the calendar
  month by month;
- **tables**: sorting by a column, the filter menu of a column and the search box a filter can hold, the rows and the
  values of a column, a button in a row, selecting rows, and the pagination (pages, rows per page, the total);
- **windows and drawers**: opened, read, a button pressed, closed three ways (the cross, Escape, a click outside), the
  focus kept in them;
- **questions**: the confirmation an app asks before an action, in a window or next to its button, read and answered;
- **pop-up messages and notices**: their text and type, going away by themselves or staying until closed, their buttons;
- **tabs**: going to a tab, the current one, unavailable ones, the content of a tab, adding and closing tabs;
- **navigation menus**: an entry chosen by its path through the submenus (in place or in a pop-up layer), the selected
  entry, submenus expanded or collapsed, unavailable entries;
- **uploads**: files chosen with the upload button or the drop area (through the browser's file chooser, as a person
  does), and the list of files with how each upload ended.

Every component is found by what a person reads: a field by its label, a table by the title over it, a window by its
title, a tab or a button by its name, a menu by its aria-label. Every step waits on the component's own state
(`aria-expanded`, `aria-selected`, `aria-sort`, `aria-invalid`, `aria-current`, the opening and closing motion of a
layer) before it reads the page. No step waits on the clock, and none waits for the network to go quiet.

No step phrase names the component set: a scenario reads `When I choose "Banana" in the "Fruit" select box` and
`Then the "Team members" table should be sorted by "Age" in ascending order`.

Ant Design is under the MIT licence. The pack's test app (in [`site/`](site)) is our own: an admin demo built from the
components (a sign-up form, pickers, a table of 25 users, windows, messages, tabs, menus and uploads), with a small
server of our own that answers uploads and keeps nothing.

CI builds that app with [DDEV](https://ddev.com) on the runner, on Node.js 24 and 26; it runs the whole suite twice
and checks that the app is the same after each run, then runs the assertions that must fail. See
[The test app](#the-test-app) and [`.github/workflows/test.yml`](.github/workflows/test.yml).

## The first page

An app made of these components has its own sign-in, if any (the pack adds none). A scenario starts on a page of the
app, with webship-js's own step:

| Step | What it does |
| --- | --- |
| `Given I am on "/#/users"` | Opens a page of the app (an address under `launchUrl`); the pack's steps then wait for the components to render |
| `When I choose "Users" in the "Main menu" navigation menu` | The same through the app's menu, the way a person does |
| `Then "Users" should be the selected entry of the "Main menu" navigation menu` | The entry the app marks for the page it shows |

```gherkin
Scenario: The app opens on its first page
  Given I am on "/"
  Then "Sign up" should be the selected entry of the "Main menu" navigation menu
  When I choose "Users" in the "Main menu" navigation menu
  Then the "Team members" table should show 10 rows
```

## From nothing to a green run

What the machine needs: git and Node.js 24 or later with npm; for the container way, Docker and
[DDEV](https://ddev.com) too. The app runs in one DDEV project (one web container with Node.js 24, capped at 1 GB: the
build needs about 300 MB, the server about 50 MB), or on this machine's Node.js.

**1. The app.** Each way makes the same app: the test app of the pack on the component set 6.7.4, built and served.
There are no accounts.

The pack's own build script (the one CI runs) makes it in a DDEV project:

```bash
git clone https://github.com/webship/ant-design-steps.git
SITE_DIR="$PWD/app" ant-design-steps/.github/scripts/build-ddev-site.sh
```

The app answers at `https://antdesignsteps.ddev.site`. Without containers, the same script builds and serves it with
this machine's Node.js (the server keeps running; its process id is in `app/app.pid`):

```bash
SITE_DIR="$PWD/app" SERVE=host PORT=6143 ant-design-steps/.github/scripts/build-ddev-site.sh
```

That app answers at `http://127.0.0.1:6143`.

In the [Webship Workspace](https://github.com/webship/workspace) (container-based, DDEV by default), its plugin for
this component set builds the same app in a sites folder and wires this pack into the testing setup of the site. A new
workspace has the `dev/` sites folder:

```bash
bash core/scripts/plugins.sh --require @webship.co/workspace-ant-design --with-needs
bash core/scripts/plugins.sh --activate ant-design --with-needs
bash core/scripts/plugins.sh --install ant-design
bash dev/cmd-ant-design-project.sh antdesignsite --install
bash dev/cmd-tools-testing.sh antdesignsite --run
```

That app answers at `https://antdesignsite.ddev.site`.

**2. A test project.**

```bash
mkdir app-tests && cd app-tests
npm init -y
npm install --save-dev webship-js @webship-js/ant-design-steps
npx init-webship-js
```

**3. `cucumber.js`.** Add the pack's step definitions after webship-js's own, and give the world its address:

```javascript
requireModule: ['tsx/cjs'],
require: [
  'node_modules/webship-js/tests/step-definitions/**/*.js',
  'node_modules/@webship-js/ant-design-steps/tests/step-definitions/**/*.js',
],
tags: process.env.CUCUMBER_TAGS || 'not @wip and not @must-fail',
worldParameters: {
  launchUrl: process.env.LAUNCH_URL || 'https://antdesignsteps.ddev.site',
  // The test app has no accounts.
  users: {},
  // The ceilings of the waits, in ms (webship-js's waitBudget; WEBSHIP_WAIT_LOOKUP, _STEP and _PAGE win).
  timeouts: { lookup: 5000, step: 10000, page: 30000 },
  // How long a notice is watched to tell that it stays until it is closed, in ms (WEBSHIP_UI_NOTICE_TIME wins).
  ui: { noticeTime: 5000 },
  // … webship-js's own parameters (minWaitTime, screenshot …)
},
```

Browser console noise: the browser logs "Failed to load resource" for the upload the test app's server refuses on
purpose; the scenario about it carries `@js-off`. Nothing else is left out. This repository's own
[`cucumber.js`](cucumber.js) is a whole example.

**4. A feature.** Copy one of the pack's features (they ship in
`node_modules/@webship-js/ant-design-steps/tests/features/`) into your `tests/features/`, or write one:

```gherkin
Feature: The users table
  Scenario: Sort and filter
    Given I am on "/#/users"
    When I sort the "Team members" table by "Age"
    Then the "Team members" table should be sorted by "Age" in ascending order
    When I filter the "City" column of the "Team members" table by "London"
    Then every row of the "Team members" table should have "London" in the "City" column
    And the "Team members" table should show 5 rows
```

The upload steps look for a file at its path, then in your `tests/fixtures/`, then in the pack's own
(`notes.txt`, `report.pdf`, `picture.png`, `fail-notes.txt`): the pack's features run as they are.

**5. Run.** Set `LAUNCH_URL` to the app's address (the default is the build script's), and run:

```bash
LAUNCH_URL=https://antdesignsteps.ddev.site npx cucumber-js
LAUNCH_URL=http://127.0.0.1:6143 npx cucumber-js                  # the app served without containers
LAUNCH_URL=https://antdesignsite.ddev.site npx cucumber-js         # the Workspace's app
npx cucumber-js tests/features/table.feature                      # one feature
CUCUMBER_TAGS=@windows npx cucumber-js                            # one tag
```

The pack's features are written for its test app (its pages, labels and data). For your own app, write the same steps
with your labels, titles and data.

## Install

```bash
npm install --save-dev webship-js @webship-js/ant-design-steps
```

Then add its steps to `cucumber.js`, after those of webship-js, as in [From nothing to a green run](#from-nothing-to-a-green-run).

In the [Webship Workspace](https://webship.co/docs/webship-workspace/1.0.x) (container-based, DDEV by default), the
[`@webship.co/workspace-ant-design`](https://github.com/webship/workspace-ant-design) plugin builds the test app and
wires this pack into its tests: see [its Install section](https://github.com/webship/workspace-ant-design#install).

## Steps

Each step's JSDoc in [`tests/step-definitions/`](tests/step-definitions) gives five ways to write it and what it says
when it fails.

### Form items

| Step | What it checks or does |
| --- | --- |
| `When I enter "ada" in the "User name" form item` | Types in the field of a form item (text, password, number, text area), found by its label; `""` empties it |
| `Then the "User name" form item should report "Please enter a user name."` | An error or a warning under the field |
| `Then the "User name" form item should report no problem` | No error and no warning |
| `Then the "Email" form item should be invalid` / `should not be invalid` | `aria-invalid` of its field |
| `Then the "Website" form item should warn "This does not look like a web address."` | A rule that only warns |
| `Then the "User name" form item should be required` / `should not be required` | The required mark, `aria-required` |
| `Then the "User name" form item should have the help text "Three letters or more."` | The extra text under the field |
| `Then the "Create an account" form should have 7 invalid items` / `no invalid items` | A whole form (by its aria-label, name or id) |

A checkbox is ticked with webship-js's own `When I check "I accept the terms"`, and a form is sent with
`When I press "Register"`.

### Select boxes, cascading selects and pickers

| Step | What it checks or does |
| --- | --- |
| `When I choose "Banana" in the "Fruit" select box` | One option, or several separated by commas in a select box of several values |
| `When I search "an" in the "Fruit" select box` | Types in its search |
| `Then the "Fruit" select box should offer "Mango"` / `should not offer …` / `should offer nothing` | Its open list |
| `Then "Atlantis" should be disabled in the "Country" select box` / `should not be disabled …` | An option's state |
| `When I remove "Research" from the "Teams" select box` | The cross of a value's tag |
| `When I choose "Europe / Germany / Berlin" in the "Delivery address" cascading select` | A path, level by level |
| `Then "Antarctica" should be disabled in the "Delivery address" cascading select` | An entry (by its path) |
| `When I set the "Delivery date" date picker to "2026-12-24"` / `the "Meeting time" time picker to "09:30"` | Typed in the format the field shows |
| `When I pick the day "2027-02-14" in the calendar of the "Delivery date" date picker` | Through the calendar, month by month |
| `When I set the "Trip dates" date range picker to "2026-12-24" and "2026-12-31"` | A range |
| `Then the "Fruit" select box should show "Banana"` / `should be empty` | The value shown (also for a cascading select, a date, a time and a date range picker) |
| `When I clear the "Fruit" select box` | Its clear button (any of the five kinds) |

### Tables

| Step | What it checks or does |
| --- | --- |
| `When I sort the "Team members" table by "Age"` / `… in descending order` | Clicks the header until its `aria-sort` says so |
| `Then the "Team members" table should be sorted by "Age" in ascending order` / `should not be sorted` | The sort order |
| `When I filter the "City" column of the "Team members" table by "London, Sydney"` | Ticks choices of the column's filter menu, then OK |
| `When I search the "Name" column of the "Team members" table for "lovelace"` | The search box a column's filter holds |
| `When I reset the filter of the "City" column of the "Team members" table` | Reset, then OK |
| `Then the "City" column of the "Team members" table should be filtered` / `should not be filtered` | Its filter in use |
| `Then the "Team members" table should show 10 rows` / `no rows` | The rows of the current page (no rows: the empty state) |
| `Then the "Age" column of the "Team members" table should start with "21, 25, 26"` | The first values of a column, in order |
| `Then every row of the "Team members" table should have "London" in the "City" column` | Every value of a column |
| `Then the "Team members" table should have a row with "Ada Lovelace"` / `should not have …` | A row, by the text of a cell |
| `When I press "Delete" in the row of "Ada Lovelace" in the "Team members" table` | A button or link of a row |
| `When I select the rows of "Ada Lovelace, Ben Stone" in the "Team members" table` / `select every row of the page …` | Row selection |
| `Then 2 rows of the "Team members" table should be selected` | Selected rows |
| `When I go to page 2 of the "Team members" table` / `the next page …` / `the previous page …` | The pagination |
| `Then the "Team members" table should be on page 2` | `aria-current="page"` |
| `When I show 5 rows per page in the "Team members" table` | The page size choice |
| `Then the pagination of the "Team members" table should say "25 users"` | The total text |

### Windows, drawers, questions, messages and notices

| Step | What it checks or does |
| --- | --- |
| `When I open the "Edit profile" window with the "Edit profile" button` / `the "Filters" drawer with …` | Opens it and waits |
| `Then the "Edit profile" window should be open` / `should not be open` | A dialog by its title, its motion over |
| `Then the "Filters" drawer should read "Filters narrow the list."` / `should not read …` | Its text |
| `When I press "Save" in the "Edit profile" window` | A button of it |
| `When I close the "Edit profile" window` / `… with Escape` / `… with a click outside it` | Closes it and waits |
| `Then the focus should be in the "Edit profile" window` | The focus kept in it |
| `Then the question "Delete the project?" should be asked` / `should not be asked` | A confirmation, in a window or next to its button |
| `Then the question "Delete the project?" should say "The project … will be removed."` | Its text |
| `When I answer "Keep it" to the question "Delete the project?"` | One of its buttons, then it is gone |
| `Then the success message "Changes saved" should pop up` | A message (success, error, warning, info, loading, or any) |
| `Then the message "Changes saved" should go away by itself` / `Then no message should pop up` | Its life |
| `Then the info notice "New comment" should pop up saying "Ada commented on your post."` | A notice by its title (and type, and text) |
| `Then the notice "Backup failed" should stay until it is closed` / `should go away by itself` | Its life |
| `When I close the notice "Backup failed"` / `When I press "Accept" in the notice "Invitation"` | Its buttons |

### Tabs and navigation menus

| Step | What it checks or does |
| --- | --- |
| `When I go to the "Billing" tab` | Clicks a tab and waits until it is the current one |
| `Then the "Billing" tab should be the current one` / `should not be …` | `aria-selected` |
| `Then the "Archive" tab should be unavailable` / `should not be unavailable` | `aria-disabled` |
| `Then the content of the "Billing" tab should read "The plan is free."` / `should not read …` | The panel the tab controls |
| `Then the tab bar of "General" should list "General, Billing, Members, Archive"` | The tabs of a bar, in order |
| `When I add a tab to the tab bar of "Draft 1"` / `When I close the "Draft 1" tab` | Tabs that are added and closed |
| `When I choose "Settings > Profile" in the "Main menu" navigation menu` | An entry by its path; submenus open in place (a click) or in a pop-up layer (the pointer) |
| `Then "Profile" should be the selected entry of the "Main menu" navigation menu` / `should not be …` | The entry the app marks |
| `When I expand the "Settings" submenu of the "Main menu" navigation menu` / `collapse …` | A submenu that opens in place |
| `Then the "Settings" submenu of the "Main menu" navigation menu should be expanded` / `collapsed` | `aria-expanded` |
| `Then "Settings > Billing" should be unavailable in the "Main menu" navigation menu` / `should not be …` | `aria-disabled` |
| `Then the "Top menu" navigation menu should list "Home, Help"` | The first level, in order |

### Uploads

| Step | What it checks or does |
| --- | --- |
| `When I upload "notes.txt, report.pdf" with the "Select files" button` | The browser's file chooser that the button opens |
| `When I upload "report.pdf" with the "Click or drag files here to upload" drop area` | The same through a drop area, found by its text |
| `Then the file "notes.txt" should be uploaded` / `should have failed to upload` | How its upload ended |
| `Then the file "picture.png" should not be in the upload list` | Refused before the upload, or removed |
| `Then the upload list should hold 2 files` / `no files` | The files listed |
| `When I remove the file "notes.txt" from the upload list` | Its remove button |

## Rules of a suite

- **Find things the way a person does**: by the label of a form item, the title of a table, window or question, the
  name of a tab or a button. Give a navigation menu an `aria-label` (or put it in a named `nav`) so a step can name it.
- **A suite makes nothing the app keeps** unless the app is yours to reset: the test app keeps everything in the page,
  so a reload brings its data back.
- **Waits are the components' own**: a step that opens a layer waits until its motion is over; one that reads a state
  waits until the state is the one it expects. Every length comes from webship-js's `waitBudget`
  (`worldParameters.timeouts`): a check waits up to `timeouts.step` (10 seconds; `minWaitTime.page` when longer), a
  look at something that is there at once or a layer that closes up to `timeouts.lookup` (5 seconds), a message or a
  notice that goes away by itself up to `timeouts.page` (30 seconds). "should stay until it is closed" watches a notice
  for `worldParameters.ui.noticeTime` (`WEBSHIP_UI_NOTICE_TIME`, ms; 5 seconds by default), the one wall-clock wait of
  the pack.

## What the components do that a suite meets

- A button with an icon has the icon's label in its accessible name ("upload Select files"): the steps find a button by
  its name or by its text alone.
- The selected entry of a navigation menu, the status of a file in an upload list and the filter in use of a table
  column carry no ARIA state; the steps read the classes the components set for them (`…-item-selected`,
  `…-list-item-done` / `-error`, the filter button's `active`).
- A select box renders only the options in view, and a hidden list for screen readers holds the values: the steps read
  the visible options and type in the search to bring one into view.
- A cascading select opens the next level with a click on an entry; only the last level chooses.
- A message and a notice close with a short motion; the steps count only those that are not leaving.
- A column header that sorts goes ascending, descending, then back to no order.

## The test app

The build script [`.github/scripts/build-ddev-site.sh`](.github/scripts/build-ddev-site.sh) makes the app in a DDEV
project of type `generic`, with no database container, the web container capped at 1 GB; or, with `SERVE=host`, on
this machine's Node.js:

1. the test app of [`site/`](site), on React 19 and Vite 8, with the component set pinned to one release
   (`ANTD_VERSION`, 6.7.4 by default): the pages Sign up (a form with its rules), Pickers, Users (the "Team members"
   table of 25 users), Windows, Feedback, Project tabs, Upload, Profile, Security, and the help pages, with a side menu
   ("Main menu") and a top menu ("Top menu");
2. `vite build`, served by [`site/serve.mjs`](site/serve.mjs) (Node.js only, no package) as a daemon of the web
   container on port 6143 (the router sends the project's address to it). The server answers `POST /api/upload`, keeps
   nothing, and refuses a file with "fail" in its name.

The test app ships in the npm package too (`site/`): the Webship Workspace's builder takes it from there.

Settings: `PROJECT_NAME`, `SITE_DIR`, `ANTD_VERSION`, `SERVE`, `PORT`, `MEMORY_LIMIT`, `START_LOCK`; `COUNTS_ONLY=1`
prints what the app holds.

## Not covered

- The components not listed above: trees and tree selects, transfer lists, sliders, rates, colour pickers,
  autocomplete, mentions, carousels, steps, tours and the charts of the companion packages.
- Tables with grouped headers, fixed columns, expandable rows, editable cells or virtual scrolling.
- Forms with lists of fields (`Form.List`) and dependent fields beyond two matching passwords.
- The 5.x line: the test app uses the 6.x props; the steps read markup both lines share, but CI proves 6.7.4 only.
- Right-to-left layouts and other locales than English.

## Licence

MIT, see [LICENSE](LICENSE). The test app is our own code under the same licence; Ant Design is MIT.

---

Logo: the Ant Design icon from [Simple Icons](https://simpleicons.org) 16.37.0 (CC0-1.0), filled with the brand colour
the set lists (#0170FE).
