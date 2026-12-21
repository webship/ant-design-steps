'use strict';

// Tables: found by the title a person reads over them (their aria-label,
// caption, title row, the title of their card, or the heading before them).
// Sorting by a column (aria-sort of its header), the filter menu of a column
// and the search box a column's filter can hold, the rows and the values of a
// column on the current page, a row action, row selection, and pagination
// (the current page is the one with aria-current="page").

const { When, Then } = require('@cucumber/cucumber');
const { friendly } = require('webship-js/tests/step-definitions/webship');
const {
  lookup,
  press,
  type,
  clean,
  listed,
  same,
  items,
  exactly,
  count,
  eventually,
  visible,
  settled,
  table,
  tableHeaders,
  tableColumn,
  tableRows,
  columnValues,
  tableRow,
  firstDataColumn,
  tablePagination,
  filterMenu,
  named,
} = require('./ui-helpers');

const SORTS = { ascending: 'ascending', descending: 'descending' };

/**
 * Sort a table by a column, in ascending order (the default) or in descending
 * order: the column's header is clicked until its aria-sort says so.
 *
 * Example #1: When I sort the "Team members" table by "Age"
 * Example #2: And I sort the "Team members" table by "Name" in descending order
 * Example #3: When we sort the "Team members" table by "Age" in ascending order
 * Example #4: And I sort the "Orders" table by "Total" in descending order
 * Example #5: When I sort the "Invoices" table by "Date"
 */
When(/^(?:I |we )?sort the "([^"]*)" table by "([^"]*)"(?: in (ascending|descending) order)?$/, async function (tableName, column, order) {
  const wanted = SORTS[order || 'ascending'];
  const wrapper = await table(this, tableName);
  const { header } = await tableColumn(this, wrapper, column, tableName);
  const sortable = await header.evaluate((th) => th.classList.contains('ant-table-column-has-sorters') || th.getAttribute('aria-description') === 'sortable' || !!th.querySelector('.ant-table-column-sorters'));
  if (!sortable) throw friendly({ message: `The column "${column}" of the table "${tableName}" does not sort.`, hint: 'A column sorts when its header shows the sort arrows.' });
  for (let click = 0; click < 3; click += 1) {
    const now = await header.getAttribute('aria-sort');
    if (now === wanted) return;
    await press(this, header.locator('.ant-table-column-sorters, .ant-table-column-title').first(), `the column header ${column}`);
    await eventually(this, () => header.getAttribute('aria-sort'), (value) => value !== now, () => ({
      message: `The header "${column}" of the table "${tableName}" did not change its sort order.`,
      hint: 'A click on a sortable header goes ascending, descending, then back to no order.',
    }), lookup(this));
  }
  const final = await header.getAttribute('aria-sort');
  if (final !== wanted) throw friendly({ message: `The table "${tableName}" could not be sorted by "${column}" in ${wanted} order: it is ${final || 'not sorted'}.`, hint: 'Some columns sort in one order only.' });
});

/**
 * A table is sorted by a column, in an order (read from the aria-sort of the
 * column's header).
 *
 * Example #1: Then the "Team members" table should be sorted by "Age" in ascending order
 * Example #2: And the "Team members" table should be sorted by "Name" in descending order
 * Example #3: Then the "Orders" table should be sorted by "Date" in descending order
 * Example #4: And the "Team members" table should be sorted by "Name" in ascending order
 * Example #5: Then the "Invoices" table should be sorted by "Total" in ascending order
 */
Then(/^the "([^"]*)" table should be sorted by "([^"]*)" in (ascending|descending) order$/, async function (tableName, column, order) {
  const wrapper = await table(this, tableName);
  await tableColumn(this, wrapper, column, tableName);
  await eventually(this, () => tableHeaders(wrapper), (headers) => headers.some((h) => same(h.name, column) && h.sort === order), (headers) => {
    const sorted = (headers || []).filter((h) => h.sort);
    return {
      message: `Expected the table "${tableName}" to be sorted by "${column}" in ${order} order, but it is ${sorted.length ? sorted.map((h) => `sorted by "${h.name}" in ${h.sort} order`).join(', ') : 'not sorted'}.`,
      hint: 'The header of the sorted column carries aria-sort.',
    };
  });
});

/**
 * A table is sorted by no column.
 *
 * Example #1: Then the "Team members" table should not be sorted
 * Example #2: And the "Orders" table should not be sorted
 * Example #3: Then the "Invoices" table should not be sorted
 * Example #4: And the "Team members" table should not be sorted
 * Example #5: Then the "Products" table should not be sorted
 */
Then(/^the "([^"]*)" table should not be sorted$/, async function (tableName) {
  const wrapper = await table(this, tableName);
  await eventually(this, () => tableHeaders(wrapper), (headers) => !headers.some((h) => h.sort), (headers) => ({
    message: `Expected the table "${tableName}" not to be sorted, but it is sorted by ${listed((headers || []).filter((h) => h.sort).map((h) => h.name))}.`,
    hint: 'A third click on a sorted header takes its order away.',
  }));
});

/** Open the filter menu of a column, unless it is open. */
async function openFilter(world, wrapper, header, column, tableName) {
  const trigger = header.locator('.ant-table-filter-trigger');
  if (!(await trigger.count())) {
    throw friendly({ message: `The column "${column}" of the table "${tableName}" has no filter.`, hint: 'A column filters when its header shows the filter button.' });
  }
  if (!(await visible(world.page.locator('.ant-table-filter-dropdown')).count())) await press(world, trigger.first(), `the filter button of ${column}`);
  const menu = await filterMenu(world);
  await settled(world, menu);
  return menu;
}

/** Confirm a filter menu with its OK button (a menu of choices), and wait until it closes. */
async function confirmFilter(world, menu) {
  const ok = named(menu, 'OK');
  if (await visible(ok).count()) await press(world, visible(ok).first(), 'OK');
  await eventually(world, () => visible(world.page.locator('.ant-table-filter-dropdown')).count(), (n) => n === 0, () => ({
    message: 'The filter menu did not close.',
    hint: 'OK (or Enter in its search box) applies a filter and closes its menu.',
  }), lookup(world));
}

/**
 * Filter a table by the choices of a column's filter menu: tick each one
 * (separated by commas), then OK. Choices ticked before stay ticked.
 *
 * Example #1: When I filter the "City" column of the "Team members" table by "London"
 * Example #2: And I filter the "City" column of the "Team members" table by "London, Sydney"
 * Example #3: When we filter the "Status" column of the "Orders" table by "Paid"
 * Example #4: And I filter the "City" column of the "Team members" table by "Amman"
 * Example #5: When I filter the "Role" column of the "Users" table by "Editor, Author"
 */
When(/^(?:I |we )?filter the "([^"]*)" column of the "([^"]*)" table by "([^"]*)"$/, async function (column, tableName, choices) {
  const wrapper = await table(this, tableName);
  const { header } = await tableColumn(this, wrapper, column, tableName);
  const menu = await openFilter(this, wrapper, header, column, tableName);
  for (const choice of items(choices)) {
    const entry = menu.locator('.ant-dropdown-menu-item, .ant-tree-treenode').filter({ hasText: exactly(choice) });
    // The menu draws its choices a moment after it opens: wait for the one the step names.
    await eventually(this, () => entry.count(), (n) => n > 0, async () => ({
      message: `The filter of the column "${column}" offers no "${choice}".`,
      hint: `It offers ${listed(await menu.locator('.ant-dropdown-menu-item, .ant-tree-treenode').allTextContents())}.`,
    }), lookup(this));
    const box = entry.first().locator('input[type=checkbox], input[type=radio]');
    const ticked = (await box.count()) ? await box.first().isChecked() : await entry.first().evaluate((node) => /selected|checked/.test(node.className));
    if (!ticked) await press(this, entry.first(), `the filter choice ${choice}`);
  }
  await confirmFilter(this, menu);
});

/**
 * Search a table by the search box of a column's filter menu (type, then
 * Enter).
 *
 * Example #1: When I search the "Name" column of the "Team members" table for "ada"
 * Example #2: And I search the "Name" column of the "Team members" table for "Stone"
 * Example #3: When we search the "Email" column of the "Users" table for "example.org"
 * Example #4: And I search the "Name" column of the "Team members" table for "zzz"
 * Example #5: When I search the "Title" column of the "Articles" table for "release"
 */
When(/^(?:I |we )?search the "([^"]*)" column of the "([^"]*)" table for "([^"]*)"$/, async function (column, tableName, text) {
  const wrapper = await table(this, tableName);
  const { header } = await tableColumn(this, wrapper, column, tableName);
  const menu = await openFilter(this, wrapper, header, column, tableName);
  const input = visible(menu.locator('input:not([type=checkbox]):not([type=radio])'));
  // The menu draws its parts a moment after it opens: wait for the search box.
  await eventually(this, () => input.count(), (n) => n > 0, () => ({ message: `The filter of the column "${column}" has no search box.`, hint: 'Its filter offers choices: filter it by one of them.' }), lookup(this));
  await type(this, input.first(), text, `the search of ${column}`);
  await input.first().press('Enter');
  await confirmFilter(this, menu);
});

/**
 * Take a column's filter away: Reset in its filter menu, then OK.
 *
 * Example #1: When I reset the filter of the "City" column of the "Team members" table
 * Example #2: And I reset the filter of the "Name" column of the "Team members" table
 * Example #3: When we reset the filter of the "Status" column of the "Orders" table
 * Example #4: And I reset the filter of the "Role" column of the "Users" table
 * Example #5: When I reset the filter of the "City" column of the "Team members" table
 */
When(/^(?:I |we )?reset the filter of the "([^"]*)" column of the "([^"]*)" table$/, async function (column, tableName) {
  const wrapper = await table(this, tableName);
  const { header } = await tableColumn(this, wrapper, column, tableName);
  const menu = await openFilter(this, wrapper, header, column, tableName);
  const reset = visible(named(menu, 'Reset'));
  // The menu draws its parts a moment after it opens: wait for its Reset button.
  await eventually(this, () => reset.count(), (n) => n > 0, () => ({ message: `The filter of the column "${column}" has no Reset button.`, hint: 'A filter menu has Reset and OK.' }), lookup(this));
  await press(this, reset.first(), 'Reset');
  if (await visible(this.page.locator('.ant-table-filter-dropdown')).count()) await confirmFilter(this, menu);
});

/**
 * A column of a table is filtered (its filter button is marked as in use), or
 * not.
 *
 * Example #1: Then the "City" column of the "Team members" table should be filtered
 * Example #2: And the "Name" column of the "Team members" table should not be filtered
 * Example #3: Then the "Status" column of the "Orders" table should be filtered
 * Example #4: But the "City" column of the "Team members" table should not be filtered
 * Example #5: Then the "Name" column of the "Team members" table should be filtered
 */
Then(/^the "([^"]*)" column of the "([^"]*)" table should( not)? be filtered$/, async function (column, tableName, not) {
  const wrapper = await table(this, tableName);
  const { header } = await tableColumn(this, wrapper, column, tableName);
  const trigger = header.locator('.ant-table-filter-trigger');
  if (!(await trigger.count())) throw friendly({ message: `The column "${column}" of the table "${tableName}" has no filter.`, hint: 'A column filters when its header shows the filter button.' });
  await eventually(this, () => trigger.first().evaluate((node) => node.classList.contains('active')), (active) => active === !not, (active) => ({
    message: `Expected the column "${column}" of the table "${tableName}" ${not ? 'not ' : ''}to be filtered, but it is ${active ? '' : 'not '}filtered.`,
    hint: 'The filter button of a filtered column is marked as in use (its "active" state).',
  }));
});

/**
 * How many rows a table shows on its current page ("no rows": the table shows
 * its empty state).
 *
 * Example #1: Then the "Team members" table should show 10 rows
 * Example #2: And the "Team members" table should show no rows
 * Example #3: Then the "Team members" table should show 1 row
 * Example #4: And the "Orders" table should show 5 rows
 * Example #5: Then the "Team members" table should show 3 rows
 */
Then(/^the "([^"]*)" table should show (\d+|no) rows?$/, async function (tableName, number) {
  const wanted = count(number);
  const wrapper = await table(this, tableName);
  await eventually(this, () => tableRows(wrapper).count(), (n) => n === wanted, (n) => ({
    message: `Expected the table "${tableName}" to show ${wanted || 'no'} row${wanted === 1 ? '' : 's'}, but it shows ${n}.`,
    hint: 'Only the rows of the current page count; filters and searches narrow them.',
  }));
  if (!wanted) {
    await eventually(this, () => wrapper.locator('.ant-table-placeholder, .ant-empty').count(), (n) => n > 0, () => ({
      message: `The table "${tableName}" shows no rows, but no empty state either.`,
      hint: 'An empty table shows its "No data" state.',
    }));
  }
});

/**
 * The first values of a column of a table on its current page, in order
 * (separated by commas): what a sort gives.
 *
 * Example #1: Then the "Age" column of the "Team members" table should start with "21, 22, 24"
 * Example #2: And the "Name" column of the "Team members" table should start with "Ada Lovelace, Ben Stone"
 * Example #3: Then the "City" column of the "Team members" table should start with "London"
 * Example #4: And the "Name" column of the "Team members" table should start with "Yara Hart"
 * Example #5: Then the "Total" column of the "Orders" table should start with "10.00, 12.50"
 */
Then(/^the "([^"]*)" column of the "([^"]*)" table should start with "([^"]*)"$/, async function (column, tableName, list) {
  const wanted = items(list);
  const wrapper = await table(this, tableName);
  const { index } = await tableColumn(this, wrapper, column, tableName);
  await eventually(this, () => columnValues(wrapper, index), (values) => wanted.every((value, i) => same(values[i], value)), (values) => ({
    message: `Expected the column "${column}" of the table "${tableName}" to start with ${listed(wanted)}, but it starts with ${(values || []).slice(0, wanted.length + 2).map((v) => `"${v}"`).join(', ') || '(no rows)'}.`,
    hint: 'The values are read in the order of the rows of the current page.',
  }));
});

/**
 * Every row of a table on its current page has a value in a column (what a
 * filter gives).
 *
 * Example #1: Then every row of the "Team members" table should have "London" in the "City" column
 * Example #2: And every row of the "Team members" table should have "Active" in the "Status" column
 * Example #3: Then every row of the "Orders" table should have "Paid" in the "Status" column
 * Example #4: And every row of the "Team members" table should have "Sydney" in the "City" column
 * Example #5: Then every row of the "Users" table should have "Editor" in the "Role" column
 */
Then(/^every row of the "([^"]*)" table should have "([^"]*)" in the "([^"]*)" column$/, async function (tableName, value, column) {
  const wrapper = await table(this, tableName);
  const { index } = await tableColumn(this, wrapper, column, tableName);
  await eventually(this, () => columnValues(wrapper, index), (values) => values.length > 0 && values.every((v) => same(v, value)), (values) => ({
    message: `Expected every row of the table "${tableName}" to have "${value}" in the column "${column}", but the column reads ${listed(values)}.`,
    hint: values && values.length ? 'A filter of the column narrows the rows to its choices.' : 'The table shows no rows.',
  }));
});

/**
 * A table has a row with a text in one of its cells on its current page, or
 * not.
 *
 * Example #1: Then the "Team members" table should have a row with "Ada Lovelace"
 * Example #2: And the "Team members" table should not have a row with "Ada Lovelace"
 * Example #3: Then the "Orders" table should have a row with "#1042"
 * Example #4: But the "Team members" table should not have a row with "Zed Unknown"
 * Example #5: Then the "Team members" table should have a row with "Ben Stone"
 */
Then(/^the "([^"]*)" table should( not)? have a row with "([^"]*)"$/, async function (tableName, not, text) {
  const wrapper = await table(this, tableName);
  const rows = tableRows(wrapper).filter({ has: this.page.locator('td', { hasText: exactly(text) }) });
  const first = await firstDataColumn(wrapper);
  await eventually(this, () => rows.count(), (n) => (n > 0) === !not, async () => ({
    message: `Expected the table "${tableName}" ${not ? 'not ' : ''}to have a row with "${text}" on its current page${not ? ', but it has' : ''}.`,
    hint: `Its first column reads ${listed((await columnValues(wrapper, first)).slice(0, 10))}.`,
  }));
});

/**
 * Press a button (or a link) in the row of a table that holds a text.
 *
 * Example #1: When I press "Delete" in the row of "Ada Lovelace" in the "Team members" table
 * Example #2: And I press "Edit" in the row of "Ben Stone" in the "Team members" table
 * Example #3: When we press "Open" in the row of "#1042" in the "Orders" table
 * Example #4: And I press "Delete" in the row of "Chloe Park" in the "Team members" table
 * Example #5: When I press "Archive" in the row of "Spring sale" in the "Campaigns" table
 */
When(/^(?:I |we )?press "([^"]*)" in the row of "([^"]*)" in the "([^"]*)" table$/, async function (label, text, tableName) {
  const wrapper = await table(this, tableName);
  const row = await tableRow(this, wrapper, text, tableName);
  const control = named(row, label).or(named(row, label, 'link'));
  if (!(await control.count())) {
    const offered = await row.locator('button, a').allTextContents();
    throw friendly({ message: `The row of "${text}" in the table "${tableName}" has no "${label}" button.`, hint: `It has ${listed(offered)}.` });
  }
  await press(this, control.first(), label);
});

/**
 * Select rows of a table (their checkboxes), by a text of each row (separated
 * by commas), or every row of the current page (the checkbox of the header).
 *
 * Example #1: When I select the rows of "Ada Lovelace, Ben Stone" in the "Team members" table
 * Example #2: And I select the rows of "Chloe Park" in the "Team members" table
 * Example #3: When we select every row of the page in the "Team members" table
 * Example #4: And I select the rows of "#1042, #1043" in the "Orders" table
 * Example #5: When I select every row of the page in the "Orders" table
 */
When(/^(?:I |we )?select (?:the rows of "([^"]*)"|every row of the page) in the "([^"]*)" table$/, async function (texts, tableName) {
  const wrapper = await table(this, tableName);
  if (!texts) {
    const all = wrapper.locator('thead .ant-table-selection-column input[type=checkbox]');
    if (!(await all.count())) throw friendly({ message: `The table "${tableName}" has no checkbox to select every row.`, hint: 'Rows can be selected when the table shows a checkbox column.' });
    if (!(await all.first().isChecked())) await press(this, all.first(), 'the box that selects all rows');
    return;
  }
  for (const text of items(texts)) {
    const row = await tableRow(this, wrapper, text, tableName);
    const box = row.locator('.ant-table-selection-column input');
    if (!(await box.count())) throw friendly({ message: `The rows of the table "${tableName}" cannot be selected.`, hint: 'Rows can be selected when the table shows a checkbox column.' });
    if (!(await box.first().isChecked())) await press(this, box.first(), `the box of the row ${text}`);
  }
});

/**
 * How many rows of a table are selected on its current page.
 *
 * Example #1: Then 2 rows of the "Team members" table should be selected
 * Example #2: And no rows of the "Team members" table should be selected
 * Example #3: Then 10 rows of the "Team members" table should be selected
 * Example #4: And 1 row of the "Orders" table should be selected
 * Example #5: Then 5 rows of the "Team members" table should be selected
 */
Then(/^(\d+|no) rows? of the "([^"]*)" table should be selected$/, async function (number, tableName) {
  const wanted = count(number);
  const wrapper = await table(this, tableName);
  const selected = wrapper.locator('tbody tr.ant-table-row').filter({ has: this.page.locator('.ant-table-selection-column input:checked') });
  await eventually(this, () => selected.count(), (n) => n === wanted, (n) => ({
    message: `Expected ${wanted || 'no'} row${wanted === 1 ? '' : 's'} of the table "${tableName}" to be selected, but ${n} ${n === 1 ? 'is' : 'are'}.`,
    hint: 'A selected row has its checkbox ticked.',
  }));
});

/**
 * Go to a page of a table (its number, or the next or the previous one), with
 * its pagination.
 *
 * Example #1: When I go to page 2 of the "Team members" table
 * Example #2: And I go to the next page of the "Team members" table
 * Example #3: When we go to the previous page of the "Team members" table
 * Example #4: And I go to page 3 of the "Team members" table
 * Example #5: When I go to page 1 of the "Orders" table
 */
When(/^(?:I |we )?go to (?:page (\d+)|the (next|previous) page) of the "([^"]*)" table$/, async function (number, direction, tableName) {
  const wrapper = await table(this, tableName);
  const before = await tablePagination(wrapper);
  if (!before.exists) throw friendly({ message: `The table "${tableName}" has no pagination.`, hint: 'A table shows its pagination when its rows fill more than one page.' });
  const bar = wrapper.locator('.ant-pagination');
  let wanted;
  if (number) {
    wanted = Number(number);
    const item = bar.locator(`.ant-pagination-item-${wanted}`);
    if (!(await item.count())) throw friendly({ message: `The pagination of the table "${tableName}" shows no page ${wanted}.`, hint: `It shows the pages ${listed(before.pages.map(String))}.` });
    await press(this, item.first(), `page ${wanted}`);
  } else {
    wanted = before.current + (direction === 'next' ? 1 : -1);
    const button = bar.locator(direction === 'next' ? '.ant-pagination-next' : '.ant-pagination-prev');
    if (await button.evaluate((li) => li.classList.contains('ant-pagination-disabled') || li.getAttribute('aria-disabled') === 'true')) {
      throw friendly({ message: `The table "${tableName}" has no ${direction} page: it is on page ${before.current}.`, hint: `Its pages: ${listed(before.pages.map(String))}.` });
    }
    await press(this, button, `the ${direction} page button`);
  }
  await eventually(this, () => tablePagination(wrapper), (now) => now.current === wanted, (now) => ({
    message: `The table "${tableName}" did not move to page ${wanted}: it is on page ${now ? now.current : '?'}.`,
    hint: 'The current page is marked with aria-current="page".',
  }));
});

/**
 * The page of a table that is shown.
 *
 * Example #1: Then the "Team members" table should be on page 2
 * Example #2: And the "Team members" table should be on page 1
 * Example #3: Then the "Orders" table should be on page 3
 * Example #4: And the "Team members" table should be on page 3
 * Example #5: Then the "Invoices" table should be on page 1
 */
Then(/^the "([^"]*)" table should be on page (\d+)$/, async function (tableName, number) {
  const wanted = Number(number);
  const wrapper = await table(this, tableName);
  await eventually(this, () => tablePagination(wrapper), (now) => now.current === wanted, (now) => ({
    message: `Expected the table "${tableName}" to be on page ${wanted}, but it is on page ${now ? now.current : '?'}.`,
    hint: 'A sort or a filter takes a table back to its first page.',
  }));
});

/**
 * Show a number of rows per page in a table, with the page size choice of its
 * pagination.
 *
 * Example #1: When I show 5 rows per page in the "Team members" table
 * Example #2: And I show 20 rows per page in the "Team members" table
 * Example #3: When we show 10 rows per page in the "Team members" table
 * Example #4: And I show 50 rows per page in the "Orders" table
 * Example #5: When I show 5 rows per page in the "Orders" table
 */
When(/^(?:I |we )?show (\d+) rows per page in the "([^"]*)" table$/, async function (size, tableName) {
  const wrapper = await table(this, tableName);
  const changer = wrapper.locator('.ant-pagination-options .ant-select');
  if (!(await changer.count())) throw friendly({ message: `The table "${tableName}" offers no choice of rows per page.`, hint: 'The choice shows next to the pagination when the table allows it.' });
  await press(this, changer.first(), 'the rows per page choice');
  const layer = await eventually(this, async () => {
    const shown = visible(this.page.locator('.ant-select-dropdown'));
    return (await shown.count()) ? shown.last() : null;
  }, (found) => !!found, () => ({ message: 'The choice of rows per page did not open.', hint: 'It opens with a click.' }));
  const option = layer.locator('.ant-select-item-option').filter({ hasText: new RegExp(`^\\s*${size}\\b`) });
  if (!(await option.count())) {
    throw friendly({ message: `The table "${tableName}" offers no ${size} rows per page.`, hint: `It offers ${listed(await layer.locator('.ant-select-item-option').allTextContents())}.` });
  }
  await press(this, option.first(), `${size} rows per page`);
  await eventually(this, () => changer.first().textContent(), (text) => new RegExp(`^\\s*${size}\\b`).test(clean(text)), (text) => ({
    message: `The table "${tableName}" did not take ${size} rows per page: it shows "${clean(text)}".`,
    hint: 'The choice shows the page size it is set to.',
  }));
});

/**
 * The total a table's pagination says (its total text, for example "25 users").
 *
 * Example #1: Then the pagination of the "Team members" table should say "25 users"
 * Example #2: And the pagination of the "Team members" table should say "24 users"
 * Example #3: Then the pagination of the "Orders" table should say "Total 120 items"
 * Example #4: And the pagination of the "Team members" table should say "5 users"
 * Example #5: Then the pagination of the "Invoices" table should say "1-10 of 42"
 */
Then(/^the pagination of the "([^"]*)" table should say "([^"]*)"$/, async function (tableName, text) {
  const wrapper = await table(this, tableName);
  await eventually(this, () => tablePagination(wrapper), (now) => same(now.total, text), (now) => ({
    message: `Expected the pagination of the table "${tableName}" to say "${text}", but it says "${now ? now.total : ''}".`,
    hint: 'The total text shows when the table sets one; filters change it.',
  }));
});
