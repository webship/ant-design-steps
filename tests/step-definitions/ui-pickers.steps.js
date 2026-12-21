'use strict';

// Choices: select boxes (one value or several, with a search), cascading
// selects (a path through lists that open one after the other), and date,
// time and date-range pickers. Each field is found by the label of its form
// item (or its aria-label, or its placeholder); each pop-up list is the one
// the field's input names in aria-controls.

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
  pathParts,
  exactly,
  eventually,
  visible,
  settled,
  pickerField,
  shownValue,
  openPopup,
  closePopup,
  selectOptions,
} = require('./ui-helpers');

const SELECT_LAYER = '.ant-select-dropdown:not(.ant-cascader-dropdown)';
const CASCADER_LAYER = '.ant-cascader-dropdown';
const PICKER_LAYER = '.ant-picker-dropdown';

/** Click one option of an open select box list; it scrolls the virtual list until the option is there. */
async function chooseOption(world, field, layer, label, boxLabel) {
  const option = layer.locator('.ant-select-item-option').filter({ hasText: exactly(label) });
  if (!(await option.count())) {
    // The list renders the options in view: type the label to narrow it, when the box searches.
    const searches = await field.box.evaluate((box) => box.classList.contains('ant-select-show-search')).catch(() => false);
    if (searches) await type(world, field.input, label, `the search of ${boxLabel || 'the select box'}`);
  }
  try {
    await eventually(world, () => option.count(), (n) => n > 0, () => ({ message: '', hint: '' }), lookup(world));
  } catch {
    const offered = await selectOptions(layer);
    throw friendly({
      message: `The "${boxLabel}" select box offers no "${label}".`,
      hint: `It offers ${listed(offered.map((o) => o.label))}.`,
    });
  }
  const target = option.first();
  if (await target.evaluate((node) => node.classList.contains('ant-select-item-option-disabled'))) {
    throw friendly({ message: `"${label}" is disabled in the "${boxLabel}" select box.`, hint: 'A disabled option cannot be chosen.' });
  }
  await press(world, target, `the option ${label}`);
}

/**
 * Choose one option of a select box, or several (separated by commas) of a
 * select box that takes several values. The options are found by the text a
 * person reads; the list is closed afterwards.
 *
 * Example #1: When I choose "Banana" in the "Fruit" select box
 * Example #2: And I choose "Design, Research" in the "Teams" select box
 * Example #3: When we choose "Jordan" in the "Country" select box
 * Example #4: And I choose "Mango" in the "Fruit" select box
 * Example #5: When I choose "Support" in the "Teams" select box
 */
When(/^(?:I |we )?choose "([^"]*)" in the "([^"]*)" select box$/, async function (labels, boxLabel) {
  const field = await pickerField(this, boxLabel, 'select box');
  for (const label of items(labels)) {
    const layer = await openPopup(this, field, SELECT_LAYER, `list of the "${boxLabel}" select box`);
    await chooseOption(this, field, layer, label, boxLabel);
  }
  await closePopup(this, field);
});

/**
 * Type in the search of a select box (it opens its list and narrows it).
 *
 * Example #1: When I search "an" in the "Fruit" select box
 * Example #2: And I search "jor" in the "Country" select box
 * Example #3: When we search "zzz" in the "Fruit" select box
 * Example #4: And I search "new" in the "Country" select box
 * Example #5: When I search "Ma" in the "Fruit" select box
 */
When(/^(?:I |we )?search "([^"]*)" in the "([^"]*)" select box$/, async function (text, boxLabel) {
  const field = await pickerField(this, boxLabel, 'select box');
  await openPopup(this, field, SELECT_LAYER, `list of the "${boxLabel}" select box`);
  await type(this, field.input, text, `the search of ${boxLabel}`);
});

/**
 * The open list of a select box offers an option (or not). The list opens
 * when it is closed.
 *
 * Example #1: Then the "Fruit" select box should offer "Banana"
 * Example #2: And the "Fruit" select box should not offer "Apple"
 * Example #3: Then the "Country" select box should offer "Jordan"
 * Example #4: But the "Country" select box should not offer "Narnia"
 * Example #5: Then the "Teams" select box should offer "Research"
 */
Then(/^the "([^"]*)" select box should( not)? offer "([^"]*)"$/, async function (boxLabel, not, label) {
  const field = await pickerField(this, boxLabel, 'select box');
  const layer = await openPopup(this, field, SELECT_LAYER, `list of the "${boxLabel}" select box`);
  await eventually(this, () => selectOptions(layer), (options) => options.some((o) => same(o.label, label)) === !not, (options) => ({
    message: `Expected the "${boxLabel}" select box ${not ? 'not ' : ''}to offer "${label}". It offers ${listed((options || []).map((o) => o.label))}.`,
    hint: 'A search narrows what the list offers; the list shows the options in view.',
  }));
});

/**
 * The open list of a select box says it has nothing to offer (its empty
 * state, after a search that finds nothing).
 *
 * Example #1: Then the "Fruit" select box should offer nothing
 * Example #2: And the "Country" select box should offer nothing
 * Example #3: Then the "Teams" select box should offer nothing
 * Example #4: And the "Status" select box should offer nothing
 * Example #5: Then the "Owner" select box should offer nothing
 */
Then(/^the "([^"]*)" select box should offer nothing$/, async function (boxLabel) {
  const field = await pickerField(this, boxLabel, 'select box');
  const layer = await openPopup(this, field, SELECT_LAYER, `list of the "${boxLabel}" select box`);
  await eventually(this, () => selectOptions(layer), (options) => options.length === 0, (options) => ({
    message: `Expected the "${boxLabel}" select box to offer nothing, but it offers ${listed((options || []).map((o) => o.label))}.`,
    hint: 'The list is empty when its search finds nothing.',
  }));
});

/**
 * An option of a select box is disabled (shown, but it cannot be chosen), or
 * not.
 *
 * Example #1: Then "Atlantis" should be disabled in the "Country" select box
 * Example #2: And "Jordan" should not be disabled in the "Country" select box
 * Example #3: Then "Archived" should be disabled in the "Status" select box
 * Example #4: But "Banana" should not be disabled in the "Fruit" select box
 * Example #5: Then "Sold out" should be disabled in the "Size" select box
 */
Then(/^"([^"]*)" should( not)? be disabled in the "([^"]*)" select box$/, async function (label, not, boxLabel) {
  const field = await pickerField(this, boxLabel, 'select box');
  const layer = await openPopup(this, field, SELECT_LAYER, `list of the "${boxLabel}" select box`);
  const options = await eventually(this, () => selectOptions(layer), (list) => list.some((o) => same(o.label, label)), (list) => ({
    message: `The "${boxLabel}" select box offers no "${label}".`,
    hint: `It offers ${listed((list || []).map((o) => o.label))}.`,
  }));
  const option = options.find((o) => same(o.label, label));
  await closePopup(this, field);
  if (option.disabled === !!not) {
    throw friendly({
      message: `Expected "${label}" ${not ? 'not ' : ''}to be disabled in the "${boxLabel}" select box, but it is ${option.disabled ? '' : 'not '}disabled.`,
      hint: 'A disabled option is greyed out and cannot be chosen.',
    });
  }
});

/**
 * The value a select box, a cascading select or a picker shows: one value, the
 * values of a select box of several values (separated by commas, in order), the
 * path of a cascading select ("Europe / Germany / Berlin"), a date, a time, or
 * a date range ("2026-12-24 to 2026-12-31").
 *
 * Example #1: Then the "Fruit" select box should show "Banana"
 * Example #2: And the "Teams" select box should show "Design, Research"
 * Example #3: Then the "Delivery address" cascading select should show "Europe / Germany / Berlin"
 * Example #4: And the "Delivery date" date picker should show "2026-12-24"
 * Example #5: Then the "Trip dates" date range picker should show "2026-12-24 to 2026-12-31"
 */
Then(/^the "([^"]*)" (select box|cascading select|date picker|time picker|date range picker) should show "([^"]*)"$/, async function (label, kind, value) {
  const field = await pickerField(this, label, kind);
  await eventually(this, () => shownValue(field), (shown) => same(shown, value), (shown) => ({
    message: `Expected the "${label}" ${kind} to show "${value}", but it shows "${clean(shown)}".`,
    hint: kind === 'cascading select' ? 'A cascading select shows its path with " / " between the levels.' : 'A field shows the value chosen last; a list of values is separated by commas.',
  }));
});

/**
 * A select box, a cascading select or a picker shows no value (only its
 * placeholder, if it has one).
 *
 * Example #1: Then the "Fruit" select box should be empty
 * Example #2: And the "Teams" select box should be empty
 * Example #3: Then the "Delivery address" cascading select should be empty
 * Example #4: And the "Delivery date" date picker should be empty
 * Example #5: Then the "Meeting time" time picker should be empty
 */
Then(/^the "([^"]*)" (select box|cascading select|date picker|time picker|date range picker) should be empty$/, async function (label, kind) {
  const field = await pickerField(this, label, kind);
  await eventually(this, () => shownValue(field), (shown) => !clean(shown), (shown) => ({
    message: `Expected the "${label}" ${kind} to be empty, but it shows "${clean(shown)}".`,
    hint: 'Its clear button empties it.',
  }));
});

/**
 * Empty a select box, a cascading select or a picker with its clear button
 * (the cross that shows when the pointer is over a field that holds a value).
 *
 * Example #1: When I clear the "Fruit" select box
 * Example #2: And I clear the "Teams" select box
 * Example #3: When we clear the "Delivery address" cascading select
 * Example #4: And I clear the "Delivery date" date picker
 * Example #5: When I clear the "Trip dates" date range picker
 */
When(/^(?:I |we )?clear the "([^"]*)" (select box|cascading select|date picker|time picker|date range picker)$/, async function (label, kind) {
  const field = await pickerField(this, label, kind);
  await field.box.hover();
  const clear = field.box.locator('.ant-select-clear, .ant-picker-clear');
  if (!(await visible(clear).count())) {
    throw friendly({ message: `The "${label}" ${kind} shows no clear button.`, hint: 'The clear button shows on a field that holds a value and allows clearing.' });
  }
  await press(this, visible(clear).first(), `the clear button of ${label}`);
  await closePopup(this, field);
});

/**
 * Remove one value of a select box of several values, with the cross of its
 * tag.
 *
 * Example #1: When I remove "Design" from the "Teams" select box
 * Example #2: And I remove "Research" from the "Teams" select box
 * Example #3: When we remove "Support" from the "Teams" select box
 * Example #4: And I remove "Red" from the "Colours" select box
 * Example #5: When I remove "Admin" from the "Roles" select box
 */
When(/^(?:I |we )?remove "([^"]*)" from the "([^"]*)" select box$/, async function (label, boxLabel) {
  const field = await pickerField(this, boxLabel, 'select box');
  const tag = field.box.locator('.ant-select-selection-item').filter({ hasText: exactly(label) });
  if (!(await tag.count())) {
    throw friendly({ message: `The "${boxLabel}" select box holds no "${label}".`, hint: `It shows "${clean(await shownValue(field))}".` });
  }
  await press(this, tag.first().locator('.ant-select-selection-item-remove'), `the remove button of ${label}`);
});

/**
 * Choose a path in a cascading select: each level of the path in the list
 * that the level before it opens ("Europe / Germany / Berlin").
 *
 * Example #1: When I choose "Europe / Germany / Berlin" in the "Delivery address" cascading select
 * Example #2: And I choose "Asia / Jordan / Amman" in the "Place of residence" cascading select
 * Example #3: When we choose "Europe / United Kingdom / London" in the "Delivery address" cascading select
 * Example #4: And I choose "Asia / Jordan / Aqaba" in the "Delivery address" cascading select
 * Example #5: When I choose "Clothing / Shirts" in the "Category" cascading select
 */
When(/^(?:I |we )?choose "([^"]*)" in the "([^"]*)" cascading select$/, async function (path, label) {
  const field = await pickerField(this, label, 'cascading select');
  const layer = await openPopup(this, field, CASCADER_LAYER, `lists of the "${label}" cascading select`);
  const parts = pathParts(path);
  for (let level = 0; level < parts.length; level += 1) {
    const column = layer.locator('.ant-cascader-menu').nth(level);
    const entry = column.locator('.ant-cascader-menu-item').filter({ has: this.page.locator('.ant-cascader-menu-item-content', { hasText: exactly(parts[level]) }) });
    try {
      await eventually(this, () => entry.count(), (n) => n > 0, () => ({ message: '', hint: '' }), lookup(this));
    } catch {
      const offered = await column.locator('.ant-cascader-menu-item').allTextContents().catch(() => []);
      throw friendly({
        message: `The "${label}" cascading select offers no "${parts[level]}"${level ? ` under "${parts.slice(0, level).join(' / ')}"` : ''}.`,
        hint: `Its list ${level ? 'at that level ' : ''}offers ${listed(offered)}.`,
      });
    }
    if (await entry.first().evaluate((node) => node.getAttribute('aria-disabled') === 'true' || node.classList.contains('ant-cascader-menu-item-disabled'))) {
      throw friendly({ message: `"${parts[level]}" is disabled in the "${label}" cascading select.`, hint: 'A disabled entry cannot be chosen.' });
    }
    await press(this, entry.first(), `the entry ${parts[level]}`);
  }
  await closePopup(this, field);
});

/**
 * An entry of a cascading select (at a path) is disabled, or not.
 *
 * Example #1: Then "Antarctica" should be disabled in the "Delivery address" cascading select
 * Example #2: And "Europe" should not be disabled in the "Delivery address" cascading select
 * Example #3: Then "Asia / Jordan" should not be disabled in the "Place of residence" cascading select
 * Example #4: But "Antarctica" should be disabled in the "Place of residence" cascading select
 * Example #5: Then "Europe / Germany" should not be disabled in the "Delivery address" cascading select
 */
Then(/^"([^"]*)" should( not)? be disabled in the "([^"]*)" cascading select$/, async function (path, not, label) {
  const field = await pickerField(this, label, 'cascading select');
  const layer = await openPopup(this, field, CASCADER_LAYER, `lists of the "${label}" cascading select`);
  const parts = pathParts(path);
  let disabled = false;
  for (let level = 0; level < parts.length; level += 1) {
    const entry = layer.locator('.ant-cascader-menu').nth(level).locator('.ant-cascader-menu-item').filter({ has: this.page.locator('.ant-cascader-menu-item-content', { hasText: exactly(parts[level]) }) });
    await eventually(this, () => entry.count(), (n) => n > 0, () => ({
      message: `The "${label}" cascading select offers no "${parts.slice(0, level + 1).join(' / ')}".`,
      hint: 'Each level of the path opens the list of the next one.',
    }));
    disabled = await entry.first().evaluate((node) => node.getAttribute('aria-disabled') === 'true' || node.classList.contains('ant-cascader-menu-item-disabled'));
    if (level < parts.length - 1) await press(this, entry.first(), `the entry ${parts[level]}`);
  }
  await closePopup(this, field);
  if (disabled === !!not) {
    throw friendly({
      message: `Expected "${path}" ${not ? 'not ' : ''}to be disabled in the "${label}" cascading select, but it is ${disabled ? '' : 'not '}disabled.`,
      hint: 'A disabled entry is greyed out and opens nothing.',
    });
  }
});

/** Type a value in an input of a picker and confirm it with Enter; the picker must then show it. */
async function typeInPicker(world, field, input, value) {
  await press(world, input, 'the field of the picker');
  await type(world, input, value, 'the field of the picker');
  await input.press('Enter');
}

/**
 * Set a date picker or a time picker by typing its value in the format the
 * field shows (for example "2026-12-24" or "09:30"), as a person can.
 *
 * Example #1: When I set the "Delivery date" date picker to "2026-12-24"
 * Example #2: And I set the "Birthday" date picker to "1990-05-17"
 * Example #3: When we set the "Meeting time" time picker to "09:30"
 * Example #4: And I set the "Start" date picker to "2027-01-01"
 * Example #5: When I set the "Meeting time" time picker to "17:45"
 */
When(/^(?:I |we )?set the "([^"]*)" (date|time) picker to "([^"]*)"$/, async function (label, kind, value) {
  const field = await pickerField(this, label, `${kind} picker`);
  await typeInPicker(this, field, field.input, value);
  await eventually(this, () => shownValue(field), (shown) => same(shown, value), (shown) => ({
    message: `The "${label}" ${kind} picker did not take "${value}": it shows "${clean(shown)}".`,
    hint: 'Type the value in the format the field shows (its placeholder tells it); a disabled day is refused.',
  }));
  await closePopup(this, field);
});

/**
 * Set a date range picker: the first date, then the second one.
 *
 * Example #1: When I set the "Trip dates" date range picker to "2026-12-24" and "2026-12-31"
 * Example #2: And I set the "Holiday" date range picker to "2027-07-01" and "2027-07-14"
 * Example #3: When we set the "Trip dates" date range picker to "2027-01-02" and "2027-01-09"
 * Example #4: And I set the "Report period" date range picker to "2026-01-01" and "2026-12-31"
 * Example #5: When I set the "Booking" date range picker to "2026-12-20" and "2026-12-22"
 */
When(/^(?:I |we )?set the "([^"]*)" date range picker to "([^"]*)" and "([^"]*)"$/, async function (label, from, to) {
  const field = await pickerField(this, label, 'date range picker');
  const inputs = field.box.locator('input');
  await typeInPicker(this, field, inputs.nth(0), from);
  await typeInPicker(this, field, inputs.nth(1), to);
  await eventually(this, () => shownValue(field), (shown) => same(shown, `${from} to ${to}`), (shown) => ({
    message: `The "${label}" date range picker did not take "${from}" and "${to}": it shows "${clean(shown)}".`,
    hint: 'Type the dates in the format the field shows; the second date cannot be before the first.',
  }));
  await closePopup(this, field);
});

/**
 * Pick a day in the calendar of a date picker, the way a person does: open it,
 * go back or forward month by month to the month of the date, and click the
 * day. The date is written as the field shows it (YYYY-MM-DD by default).
 *
 * Example #1: When I pick the day "2026-12-24" in the calendar of the "Delivery date" date picker
 * Example #2: And I pick the day "2027-02-14" in the calendar of the "Delivery date" date picker
 * Example #3: When we pick the day "2026-11-30" in the calendar of the "Birthday" date picker
 * Example #4: And I pick the day "2027-01-01" in the calendar of the "Start" date picker
 * Example #5: When I pick the day "2026-12-31" in the calendar of the "Delivery date" date picker
 */
When(/^(?:I |we )?pick the day "(\d{4})-(\d{2})-(\d{2})" in the calendar of the "([^"]*)" date picker$/, async function (year, month, day, label) {
  const field = await pickerField(this, label, 'date picker');
  const layer = await openPopup(this, field, PICKER_LAYER, `calendar of the "${label}" date picker`);
  const date = `${year}-${month}-${day}`;
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const shownMonth = async () => layer.evaluate((element) => {
    const panel = element.querySelector('.ant-picker-date-panel');
    if (!panel) return null;
    const monthText = (panel.querySelector('.ant-picker-month-btn') || {}).textContent || '';
    const yearText = (panel.querySelector('.ant-picker-year-btn') || {}).textContent || '';
    return { month: monthText.trim().slice(0, 3).toLowerCase(), year: Number(yearText.replace(/\D/g, '')) };
  });
  for (let step = 0; step < 240; step += 1) {
    const shown = await shownMonth();
    if (!shown) throw friendly({ message: `The calendar of the "${label}" date picker shows no month.`, hint: 'The day is picked in the calendar of days.' });
    const have = shown.year * 12 + MONTHS.indexOf(shown.month);
    const want = Number(year) * 12 + Number(month) - 1;
    if (have === want) break;
    await press(this, layer.locator(have < want ? '.ant-picker-header-next-btn' : '.ant-picker-header-prev-btn').first(), have < want ? 'the next month button' : 'the previous month button');
    await eventually(this, shownMonth, (now) => now && (now.year * 12 + MONTHS.indexOf(now.month)) !== have, () => ({
      message: `The calendar of the "${label}" date picker did not move to another month.`,
      hint: 'The arrows of its header move it by one month.',
    }), lookup(this));
  }
  const cell = layer.locator(`td[title="${date}"]`).first();
  if (!(await cell.count())) {
    throw friendly({ message: `The calendar of the "${label}" date picker has no day "${date}".`, hint: 'Write the date as YYYY-MM-DD, the format of the calendar cells.' });
  }
  if (await cell.evaluate((td) => td.classList.contains('ant-picker-cell-disabled'))) {
    throw friendly({ message: `The day "${date}" is disabled in the calendar of the "${label}" date picker.`, hint: 'A disabled day cannot be picked.' });
  }
  await press(this, cell, `the day ${date}`);
  await settled(this, layer);
});
