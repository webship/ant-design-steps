'use strict';

// Shared helpers for the step files of this pack.
//
// Not a step file: it registers no step definitions and no hooks. It holds the
// plumbing the steps use and that a project can require for its own steps:
// the wait budget, the way each component is found (by its label, its title,
// its role or the text a person reads), and the states each one reports.
//
// The components render in two places: in the page, and in pop-up layers at
// the end of the body (the options of a select box, the calendar of a date
// picker, the filter menu of a table, the windows, the messages). A layer
// that closes stays in the page for a moment while it fades: every check here
// reads what is visible, and waits on the component's own state (aria-expanded,
// aria-selected, aria-sort, aria-invalid, aria-current, the motion classes of
// a window that opens or closes) rather than on a fixed sleep or the network
// going quiet.
//
// Where the components give a state no ARIA attribute (the selected entry of
// a navigation menu, the status of a file in an upload list, the filter of a
// table column that is in use), the class the component sets for that state is
// read. Those few classes are named in the README.
//
// Everything builds on webship-js's own helpers (`friendly`, `eventually`,
// `waitBudget`, `clickLocator`, `fillLocator`, `waitOut`) so the steps wait
// and fail the way the core webship-js steps do.

const webship = require('webship-js/tests/step-definitions/webship');

const {
  friendly, waitBudget, clickLocator, fillLocator, waitOut,
} = webship;

/**
 * The per-assertion wait budget: `minWaitTime.page` from cucumber.js, at least
 * webship-js's `waitBudget(world, 'step')` (`WEBSHIP_WAIT_STEP`, then
 * `worldParameters.timeouts.step`, 10 seconds by default). Kept below
 * webship-js's 45 second step timeout.
 *
 * @param {object} world
 * @returns {number}
 */
function budget(world) {
  return Math.max((world && world.minWaitTime && world.minWaitTime.page) || 0, waitBudget(world, 'step'));
}

/**
 * How long a look at something that is there at once, or a layer that closes,
 * may take: webship-js's `waitBudget(world, 'lookup')` (`WEBSHIP_WAIT_LOOKUP`,
 * then `worldParameters.timeouts.lookup`, 5 seconds by default).
 */
function lookup(world) {
  return waitBudget(world, 'lookup');
}

/**
 * How long a message or a notice that goes away by itself is waited for:
 * webship-js's `waitBudget(world, 'page')` (`WEBSHIP_WAIT_PAGE`, then
 * `worldParameters.timeouts.page`, 30 seconds by default).
 */
function goneBudget(world) {
  return waitBudget(world, 'page');
}

/**
 * How long a notice is watched to tell that it stays until it is closed (ms):
 * `WEBSHIP_UI_NOTICE_TIME`, then `worldParameters.ui.noticeTime`, then
 * webship-js's `waitBudget(world, 'lookup')` (5 seconds by default, a little
 * longer than the 4.5 seconds a notice that goes away by itself stays).
 */
function noticeTime(world) {
  const own = Number(process.env.WEBSHIP_UI_NOTICE_TIME)
    || Number(world && world.parameters && world.parameters.ui && world.parameters.ui.noticeTime);
  return own > 0 ? own : waitBudget(world, 'lookup');
}

/**
 * Click an element a step found, with webship-js's `clickLocator` (the one
 * visible match, Playwright's actionability, a failure that says why not),
 * within the budget.
 */
async function press(world, locator, name) {
  await clickLocator(world.page, locator, name, { world, timeout: budget(world) });
}

/** Fill a field a step found, with webship-js's `fillLocator` (a failure that says why not). */
async function type(world, locator, value, name) {
  await fillLocator(world.page, locator, value, name);
}

/** White space collapsed and trimmed. */
function clean(text) {
  return String(text === null || text === undefined ? '' : text).replace(/\s+/g, ' ').trim();
}

/** A list for an error message: `"a", "b", "c"` or `(none)`. */
function listed(values) {
  const items = [...new Set((values || []).map(clean).filter(Boolean))];
  return items.length ? items.map((item) => `"${item}"`).join(', ') : '(none)';
}

/** The same text, letter case and white space aside. */
function same(a, b) {
  return clean(a).toLowerCase() === clean(b).toLowerCase();
}

/** Whether `text` holds `part`, letter case and white space aside. */
function holds(text, part) {
  return clean(text).toLowerCase().includes(clean(part).toLowerCase());
}

/** A comma-separated list of a step ("Apple, Banana") as its items. */
function items(text) {
  return String(text || '').split(',').map(clean).filter(Boolean);
}

/** A path of a step ("Europe / Germany / Berlin" or "Settings > Profile") as its parts. */
function pathParts(text) {
  return String(text || '').split(/\s+[/>]\s+/).map(clean).filter(Boolean);
}

/** A regular expression that matches exactly this text (white space aside), for Playwright filters. */
function exactly(text) {
  const escaped = clean(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
  return new RegExp(`^\\s*${escaped}\\s*$`, 'i');
}

/**
 * The buttons (or links) of a scope that a person calls `label`: by their
 * accessible name, or by their text alone (a button with an icon has the
 * icon's label in its accessible name: "upload Select files").
 */
function named(scope, label, role = 'button') {
  return scope.getByRole(role, { name: exactly(label) }).or(scope.getByRole(role).filter({ hasText: exactly(label) }));
}

/** A whole number of a step: "3", or "no" for 0. */
function count(text) {
  return text === 'no' ? 0 : Number(text);
}

/**
 * Read `read` until `check` accepts its value, at most `timeout` ms (the
 * budget by default), with webship-js's `eventually`; then throw the friendly
 * error `explain` builds from the last value read, in the step's own words.
 * (webship-js's `eventually` reads an error of `read` as "not yet", so what it
 * throws is the wait running out.) A read must not wait for an element: it
 * runs inside the wait.
 */
async function eventually(world, read, check, explain, timeout) {
  let value;
  try {
    return await webship.eventually(world, async () => { value = await read(); return value; },
      (v) => v !== undefined && check(v), { timeout: timeout || budget(world) });
  } catch (error) {
    throw friendly(await explain(value));
  }
}

/** The visible elements of a locator, as a new locator. */
function visible(locator) {
  return locator.filter({ visible: true });
}

/**
 * Wait until a locator has exactly one visible element, and give it. When
 * there is none in time, fail with `explain()` (a message and a hint); when
 * there are several, take the last one (the layer opened last is on top).
 */
async function one(world, locator, explain, timeout) {
  const shown = visible(locator);
  await eventually(world, () => shown.count(), (n) => n > 0, () => explain(), timeout);
  const n = await shown.count();
  return shown.nth(n - 1);
}

/**
 * Wait until an element and its parents (three levels up) carry no motion
 * class: a window, a drawer or a pop-up layer that is still opening or
 * closing has classes such as `…-zoom-enter`, `…-appear-active`,
 * `…-leave` or `…-motion-…` until its transition ends.
 */
async function settled(world, locator, timeout) {
  // One read of what is there now (evaluateAll does not wait for an element): it runs inside the wait.
  const moving = () => locator.evaluateAll((elements) => elements.some((element) => {
    let node = element;
    for (let level = 0; node && level < 4; level += 1, node = node.parentElement) {
      if (/(^|\s)[\w-]+-(enter|appear|leave)(-start|-active|-prepare)?(\s|$)/.test(String(node.className || ''))) return true;
    }
    return false;
  }));
  try {
    await webship.eventually(world, moving, (still) => !still, { timeout: timeout || lookup(world) });
  } catch (error) {
    // Still moving at the end of the lookup length: the step goes on, and the check it makes next waits on the
    // component's own state, which says what is wrong.
  }
}

// ---------------------------------------------------------------------------
// Form items: the label, the control, the messages under it
// ---------------------------------------------------------------------------

/** The labels of the visible form items, for an error message. */
async function formItemLabels(world) {
  return world.page.locator('.ant-form-item').evaluateAll((all) => all
    .filter((item) => item.offsetParent !== null)
    .map((item) => {
      const label = item.querySelector('.ant-form-item-label label');
      if (label) return label.textContent;
      const box = item.querySelector('.ant-checkbox-wrapper, .ant-switch, .ant-radio-group');
      return box ? box.textContent : '';
    })).catch(() => []);
}

/**
 * The visible form item whose label reads `label` (a field's label, or the
 * text of the checkbox a form item holds without a label).
 */
async function formItem(world, label) {
  const page = world.page;
  const items = page.locator('.ant-form-item').filter({
    has: page.locator('.ant-form-item-label > label, .ant-form-item-label > span, .ant-checkbox-wrapper', { hasText: exactly(label) }),
  });
  return one(world, items, async () => ({
    message: `The page shows no form item "${label}".`,
    hint: `A form item is found by its label. The page shows the form items ${listed(await formItemLabels(world))}.`,
  }));
}

/** The control of a form item: the element its label points to, else its first input. */
async function formControl(world, item) {
  const target = await item.locator('.ant-form-item-label label[for]').first().getAttribute('for').catch(() => null);
  if (target) {
    const byId = item.locator(`[id="${target.replace(/"/g, '\\"')}"]`);
    if (await byId.count()) return byId.first();
  }
  return item.locator('input, textarea, [role=combobox], [role=switch]').first();
}

/** What a form item reports: its errors, its warnings, its help text, and whether it is marked invalid. */
async function formItemState(item) {
  return item.evaluate((element) => {
    const texts = (selector) => [...element.querySelectorAll(selector)]
      .filter((node) => node.offsetParent !== null && !/leave/.test(String(node.className)))
      .map((node) => node.textContent.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const invalid = !!element.querySelector('[aria-invalid="true"]') || element.classList.contains('ant-form-item-has-error');
    const required = !!element.querySelector('[aria-required="true"], .ant-form-item-required');
    return {
      errors: texts('.ant-form-item-explain-error'),
      warnings: texts('.ant-form-item-explain-warning'),
      help: texts('.ant-form-item-extra'),
      invalid,
      required,
    };
  });
}

// ---------------------------------------------------------------------------
// Select boxes, cascading selects, pickers: the field by its label, the
// pop-up layer it opens
// ---------------------------------------------------------------------------

/**
 * The field of a select box, cascading select or picker, by the label of its
 * form item, else by its own accessible name (aria-label), else by its
 * placeholder. Gives `{ input, box }`: the input of the field and the box
 * around it (the element that shows the chosen value).
 */
async function pickerField(world, label, kind) {
  const page = world.page;
  const boxSelector = '.ant-select, .ant-cascader, .ant-picker';
  let input = null;
  const items = visible(page.locator('.ant-form-item').filter({ has: page.locator('.ant-form-item-label > label', { hasText: exactly(label) }) }));
  if (await items.count()) {
    input = items.first().locator(`${boxSelector.split(', ').map((s) => `${s} input`).join(', ')}`).first();
  }
  if (!input || !(await input.count())) {
    const named = visible(page.getByLabel(label, { exact: true }));
    if (await named.count()) input = named.first();
  }
  if (!input || !(await input.count())) {
    const placed = visible(page.getByPlaceholder(label, { exact: true }));
    if (await placed.count()) input = placed.first();
  }
  if (!input || !(await input.count())) {
    throw friendly({
      message: `The page shows no ${kind} "${label}".`,
      hint: `A ${kind} is found by the label of its form item, its aria-label or its placeholder. The page shows the form items ${listed(await formItemLabels(world))}.`,
    });
  }
  const box = input.locator(`xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " ant-select ") or contains(concat(" ", normalize-space(@class), " "), " ant-picker ") or contains(concat(" ", normalize-space(@class), " "), " ant-cascader ")][1]`);
  return { input, box: (await box.count()) ? box : input };
}

/** The text a select box, cascading select or picker shows (its value, or nothing). */
async function shownValue(field) {
  return field.box.evaluate((box) => {
    const tags = [...box.querySelectorAll('.ant-select-selection-item-content, .ant-select-selection-item .ant-select-selection-item-content')];
    if (box.classList.contains('ant-select-multiple')) {
      const chips = [...box.querySelectorAll('.ant-select-selection-item')].filter((chip) => !chip.classList.contains('ant-select-selection-overflow-item-rest'));
      return chips.map((chip) => (chip.getAttribute('title') || chip.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(', ');
    }
    if (box.classList.contains('ant-picker')) {
      return [...box.querySelectorAll('input')].map((input) => input.value).filter(Boolean).join(' to ');
    }
    const shown = box.querySelector('.ant-select-selection-item, .ant-select-content-value, .ant-select-selector-value');
    if (shown) return (shown.getAttribute('title') || shown.textContent || '').replace(/\s+/g, ' ').trim();
    if (tags.length) return tags.map((tag) => tag.textContent.trim()).join(', ');
    const content = box.querySelector('.ant-select-content, .ant-select-selector');
    if (!content) return '';
    const clone = content.cloneNode(true);
    clone.querySelectorAll('.ant-select-placeholder, .ant-select-selection-placeholder, input').forEach((node) => node.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  });
}

/** The pop-up layer a field opened: the one its input names (aria-controls), else the last visible one of its kind. */
async function popupOf(world, field, selector, what) {
  const page = world.page;
  const controls = await field.input.getAttribute('aria-controls').catch(() => null);
  if (controls) {
    const list = page.locator(`[id="${controls}"]`);
    const layer = page.locator(selector).filter({ has: list });
    if (await visible(layer).count()) return visible(layer).last();
  }
  return one(world, page.locator(selector), () => ({
    message: `The ${what} did not open.`,
    hint: 'It opens when the field is clicked; a disabled field opens nothing.',
  }));
}

/** Open the pop-up layer of a field (a click on it), unless it is open. */
async function openPopup(world, field, selector, what) {
  const expanded = await field.input.getAttribute('aria-expanded').catch(() => null);
  if (expanded !== 'true') {
    await press(world, field.box, 'the field');
  }
  const layer = await popupOf(world, field, selector, what);
  await settled(world, layer);
  return layer;
}

/** Close the pop-up layer of a field (Escape in it), and wait until it is gone. */
async function closePopup(world, field) {
  const expanded = await field.input.getAttribute('aria-expanded').catch(() => null);
  if (expanded === 'true') {
    await field.input.press('Escape');
    await eventually(world, () => field.input.getAttribute('aria-expanded'), (value) => value !== 'true', () => ({
      message: 'The pop-up list of the field did not close.',
      hint: 'Escape closes it.',
    }), lookup(world));
  }
}

/** The visible options of an open select box list: `{ label, disabled, selected }` each. */
async function selectOptions(layer) {
  return layer.locator('.ant-select-item-option').evaluateAll((all) => all.map((option) => ({
    label: (option.getAttribute('title') || option.textContent || '').replace(/\s+/g, ' ').trim(),
    disabled: option.classList.contains('ant-select-item-option-disabled') || option.getAttribute('aria-disabled') === 'true',
    selected: option.classList.contains('ant-select-item-option-selected') || option.getAttribute('aria-selected') === 'true',
  })));
}

// ---------------------------------------------------------------------------
// Tables: by the title a person reads over them
// ---------------------------------------------------------------------------

/** The names of the tables of the page (their titles), for an error message. */
async function tableNames(world) {
  return world.page.locator('.ant-table-wrapper').evaluateAll((all) => all.map((wrapper) => {
    const text = (node) => (node ? node.textContent.replace(/\s+/g, ' ').trim() : '');
    const own = wrapper.querySelector('.ant-table-title') || null;
    const card = wrapper.closest('.ant-card');
    return wrapper.getAttribute('aria-label') || text(own) || (card ? text(card.querySelector('.ant-card-head-title')) : '');
  }));
}

/**
 * The table a person calls `name`: the one whose aria-label, caption, title
 * row, card title or closest heading before it reads `name`.
 */
async function table(world, name) {
  const page = world.page;
  const index = await eventually(world, () => page.locator('.ant-table-wrapper').evaluateAll((all, wanted) => {
    const norm = (value) => String(value || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const text = (node) => (node ? node.textContent : '');
    const precedingHeading = (wrapper) => {
      const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role=heading]')];
      let found = null;
      for (const heading of headings) {
        if (heading.compareDocumentPosition(wrapper) & Node.DOCUMENT_POSITION_FOLLOWING) found = heading;
      }
      return found;
    };
    for (let i = 0; i < all.length; i += 1) {
      const wrapper = all[i];
      if (wrapper.offsetParent === null) continue;
      const tableElement = wrapper.querySelector('table');
      const card = wrapper.closest('.ant-card');
      const names = [
        wrapper.getAttribute('aria-label'),
        tableElement && tableElement.getAttribute('aria-label'),
        text(wrapper.querySelector('caption')),
        text(wrapper.querySelector('.ant-table-title')),
        card && text(card.querySelector('.ant-card-head-title')),
        text(precedingHeading(wrapper)),
      ];
      if (names.some((candidate) => norm(candidate) === norm(wanted))) return i;
    }
    return -1;
  }, name), (i) => i >= 0, () => ({
    message: `The page shows no table "${name}".`,
    hint: 'A table is found by its aria-label, its caption, its title row, the title of its card or the heading before it.',
  })).catch(async (error) => {
    const names = await tableNames(world);
    throw friendly({ message: `The page shows no table "${name}".`, hint: `The page shows the tables ${listed(names)}.`, cause: error });
  });
  return page.locator('.ant-table-wrapper').nth(index);
}

/** The column headers of a table: `{ name, sort }` each, in order, the selection column as "". */
async function tableHeaders(wrapper) {
  return wrapper.locator('thead tr').last().locator('th').evaluateAll((all) => all.map((th) => ({
    name: (th.getAttribute('aria-label') || (th.querySelector('.ant-table-column-title') || th).textContent || '').replace(/\s+/g, ' ').trim(),
    sort: th.getAttribute('aria-sort') || '',
    selection: th.classList.contains('ant-table-selection-column'),
  })).map((header) => (header.selection ? { ...header, name: '' } : header)));
}

/** The header cell of a column of a table, and its position. */
async function tableColumn(world, wrapper, column, tableName) {
  const headers = await eventually(world, () => tableHeaders(wrapper), (list) => list.some((header) => same(header.name, column)), (list) => ({
    message: `The table "${tableName}" has no column "${column}".`,
    hint: `Its columns are ${listed((list || []).map((header) => header.name))}.`,
  }));
  const index = headers.findIndex((header) => same(header.name, column));
  return { index, header: wrapper.locator('thead tr').last().locator('th').nth(index) };
}

/** The data rows of a table on its current page (the empty-state row aside). */
function tableRows(wrapper) {
  return wrapper.locator('tbody tr.ant-table-row');
}

/** The texts of one column of a table on its current page, in order. */
async function columnValues(wrapper, index) {
  return tableRows(wrapper).evaluateAll((rows, i) => rows.map((row) => {
    const cell = row.querySelectorAll(':scope > td')[i];
    return cell ? cell.textContent.replace(/\s+/g, ' ').trim() : '';
  }), index);
}

/** The row of a table that holds a text (in any cell, exactly). */
async function tableRow(world, wrapper, text, tableName) {
  const rows = tableRows(wrapper).filter({ has: world.page.locator('td', { hasText: exactly(text) }) });
  return one(world, rows, async () => ({
    message: `The table "${tableName}" has no row with "${text}" on its current page.`,
    hint: `Its first column reads ${listed((await columnValues(wrapper, await firstDataColumn(wrapper))).slice(0, 10))}. A row is found by the text of one of its cells; another page of the table may hold it.`,
  }));
}

/** The position of the first column that is not the selection column. */
async function firstDataColumn(wrapper) {
  const headers = await tableHeaders(wrapper);
  const index = headers.findIndex((header) => !header.selection && header.name);
  return index < 0 ? 0 : index;
}

/** The pagination of a table: the current page and the total text. */
async function tablePagination(wrapper) {
  return wrapper.evaluate((element) => {
    const bar = element.querySelector('.ant-pagination');
    if (!bar) return { current: 1, total: '', pages: [1], exists: false };
    const current = bar.querySelector('[aria-current="page"], .ant-pagination-item-active');
    const pages = [...bar.querySelectorAll('.ant-pagination-item')].map((item) => Number(item.getAttribute('title') || item.textContent));
    const total = bar.querySelector('.ant-pagination-total-text');
    return {
      current: Number(current ? (current.getAttribute('title') || current.textContent) : 1),
      total: total ? total.textContent.replace(/\s+/g, ' ').trim() : '',
      pages,
      exists: true,
    };
  });
}

/** The open filter menu of a table column (the last visible one). */
async function filterMenu(world) {
  return one(world, world.page.locator('.ant-table-filter-dropdown'), () => ({
    message: 'The filter menu of the column did not open.',
    hint: 'It opens with the filter button in the header of the column.',
  }));
}

// ---------------------------------------------------------------------------
// Windows, drawers, questions, messages, notices
// ---------------------------------------------------------------------------

/** The visible dialogs of the page: `{ name, drawer }` each. */
async function dialogNames(world) {
  return world.page.locator('[role=dialog]').evaluateAll((all) => all
    .filter((dialog) => dialog.offsetParent !== null || dialog.getClientRects().length)
    .map((dialog) => {
      const id = dialog.getAttribute('aria-labelledby');
      const title = id ? document.getElementById(id) : null;
      return { name: (title ? title.textContent : dialog.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(), drawer: !!dialog.closest('.ant-drawer') };
    }));
}

/** A window (modal) or a drawer by its title, as a locator (visible or not). */
function dialog(world, name, kind) {
  const all = world.page.getByRole('dialog', { name: exactly(name) });
  return kind === 'drawer'
    ? all.filter({ has: world.page.locator('xpath=self::*[ancestor::*[contains(concat(" ", normalize-space(@class), " "), " ant-drawer ")]]') })
    : all.filter({ has: world.page.locator('xpath=self::*[not(ancestor::*[contains(concat(" ", normalize-space(@class), " "), " ant-drawer ")])]') });
}

/** Wait until a window or drawer is open (visible, its opening motion over), and give it. */
async function openDialog(world, name, kind) {
  const found = await one(world, dialog(world, name, kind), async () => ({
    message: `The "${name}" ${kind} is not open.`,
    hint: `Open ${kind === 'drawer' ? 'drawers' : 'windows'}: ${listed((await dialogNames(world)).filter((d) => (kind === 'drawer') === d.drawer).map((d) => d.name))}.`,
  }));
  await settled(world, found);
  return found;
}

/** The visible question layers: a confirmation window or a small confirmation next to a button. */
function questions(world) {
  return world.page.locator('.ant-modal-confirm, .ant-popconfirm');
}

/** The question whose title reads `title`. */
async function question(world, title) {
  const found = await one(world, questions(world).filter({ has: world.page.locator('.ant-modal-confirm-title, .ant-popconfirm-title', { hasText: exactly(title) }) }), async () => ({
    message: `No question "${title}" is asked.`,
    hint: `The questions shown: ${listed(await visible(questions(world)).locator('.ant-modal-confirm-title, .ant-popconfirm-title').allTextContents())}.`,
  }));
  await settled(world, found);
  return found;
}

/** The pop-up messages shown: `{ text, type }` each. */
async function messages(world) {
  return world.page.locator('.ant-message-notice').evaluateAll((all) => all
    .filter((notice) => notice.offsetParent !== null && !/leave/.test(String(notice.className)))
    .map((notice) => {
      const kinds = `${notice.className} ${[...notice.querySelectorAll('[class]')].map((node) => node.className).join(' ')}`;
      const type = (kinds.match(/ant-message-(?:notice-)?(success|error|warning|info|loading)\b/) || [])[1] || '';
      return { text: notice.textContent.replace(/\s+/g, ' ').trim(), type };
    }));
}

/** The notices shown: `{ title, description, type, element index }` each. */
async function notices(world) {
  return world.page.locator('.ant-notification-notice').evaluateAll((all) => all.map((notice, index) => {
    const text = (selector) => {
      const node = notice.querySelector(selector);
      return node ? node.textContent.replace(/\s+/g, ' ').trim() : '';
    };
    const kinds = [...notice.querySelectorAll('[class]')].map((node) => node.className).join(' ') + ' ' + notice.className;
    return {
      index,
      shown: notice.offsetParent !== null && !/leave/.test(String(notice.className)),
      title: text('.ant-notification-notice-title') || text('.ant-notification-notice-message'),
      description: text('.ant-notification-notice-description'),
      type: (kinds.match(/ant-notification-notice-(?:icon-)?(success|error|warning|info)\b/) || [])[1] || '',
    };
  }).filter((notice) => notice.shown));
}

/** The notice whose title reads `title`. */
async function notice(world, title) {
  const list = await eventually(world, () => notices(world), (all) => all.some((n) => same(n.title, title)), (all) => ({
    message: `No notice "${title}" is shown.`,
    hint: `The notices shown: ${listed((all || []).map((n) => n.title))}. A notice goes away by itself after its time unless it is kept until closed.`,
  }));
  const found = list.filter((n) => same(n.title, title)).pop();
  return world.page.locator('.ant-notification-notice').nth(found.index);
}

// ---------------------------------------------------------------------------
// Tabs, menus, uploads
// ---------------------------------------------------------------------------

/** A tab by its label (role tab), visible. */
async function tab(world, label) {
  return one(world, world.page.getByRole('tab', { name: exactly(label) }), async () => ({
    message: `The page shows no tab "${label}".`,
    hint: `The tabs shown: ${listed(await visible(world.page.getByRole('tab')).allTextContents())}.`,
  }));
}

/** The names of the navigation menus of the page (their aria-labels), for an error message. */
async function menuNames(world) {
  return world.page.locator('.ant-menu-root[role=menu]').evaluateAll((all) => all.map((menu) => menu.getAttribute('aria-label') || '(no name)'));
}

/** A navigation menu by its name (aria-label, or the aria-label of the nav landmark around it). */
async function menu(world, name) {
  const page = world.page;
  const menus = page.locator('.ant-menu-root[role=menu]').filter({ visible: true });
  const named = menus.and(page.getByRole('menu', { name: exactly(name) }))
    .or(page.getByRole('navigation', { name: exactly(name) }).locator('.ant-menu-root[role=menu]'));
  try {
    await eventually(world, () => named.count(), (n) => n > 0, () => ({ message: '', hint: '' }));
    return named.first();
  } catch {
    // Explained below.
  }
  throw friendly({
    message: `The page shows no navigation menu "${name}".`,
    hint: `A navigation menu is found by its aria-label (or that of the nav around it). The menus: ${listed(await menuNames(world))}.`,
  });
}

/**
 * An entry of a menu (or of an open submenu of it), by the text of its title.
 * Gives the element with role menuitem (for a submenu, its title row).
 */
function menuEntry(world, scope, label) {
  return scope.locator('[role=menuitem]').filter({ has: world.page.locator('.ant-menu-title-content', { hasText: exactly(label) }) });
}

/** The list that a submenu title opens (inline, or in a pop-up layer), by its aria-controls. */
function submenuList(world, title) {
  return title.getAttribute('aria-controls').then((id) => (id ? world.page.locator(`[id="${id}"]`) : null));
}

/** The upload list items shown: `{ name, status }` each, in order. */
async function uploadItems(world) {
  return world.page.locator('.ant-upload-list-item').evaluateAll((all) => all
    .filter((item) => item.offsetParent !== null && !/leave/.test(String(item.parentElement && item.parentElement.className)))
    .map((item) => {
      const name = item.querySelector('.ant-upload-list-item-name');
      const status = (String(item.className).match(/ant-upload-list-item-(done|error|uploading|removed)\b/) || [])[1] || '';
      return { name: (name ? (name.getAttribute('title') || name.textContent) : item.textContent).replace(/\s+/g, ' ').trim(), status };
    }));
}

module.exports = {
  lookup,
  goneBudget,
  noticeTime,
  press,
  type,
  waitOut,
  named,
  budget,
  clean,
  listed,
  same,
  holds,
  items,
  pathParts,
  exactly,
  count,
  eventually,
  visible,
  one,
  settled,
  formItem,
  formItemLabels,
  formControl,
  formItemState,
  pickerField,
  shownValue,
  popupOf,
  openPopup,
  closePopup,
  selectOptions,
  table,
  tableNames,
  tableHeaders,
  tableColumn,
  tableRows,
  columnValues,
  tableRow,
  firstDataColumn,
  tablePagination,
  filterMenu,
  dialog,
  dialogNames,
  openDialog,
  questions,
  question,
  messages,
  notices,
  notice,
  tab,
  menu,
  menuNames,
  menuEntry,
  submenuList,
  uploadItems,
};
