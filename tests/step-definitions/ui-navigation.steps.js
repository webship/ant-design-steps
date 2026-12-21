'use strict';

// Tabs (role tab, aria-selected, aria-disabled, the panel each one controls,
// and the tabs that can be added and closed) and navigation menus (role menu
// named by its aria-label; entries with role menuitem; submenus that open
// inline or in a pop-up layer, with aria-expanded on their title).

const { When, Then } = require('@cucumber/cucumber');
const { friendly } = require('webship-js/tests/step-definitions/webship');
const {
  lookup,
  press,
  clean,
  listed,
  same,
  holds,
  items,
  pathParts,
  exactly,
  eventually,
  visible,
  settled,
  tab,
  menu,
  menuEntry,
  submenuList,
} = require('./ui-helpers');

/** The panel a tab controls (aria-controls). */
async function tabPanel(world, found) {
  const id = await found.getAttribute('aria-controls');
  return id ? world.page.locator(`[id="${id}"]`) : null;
}

/**
 * Go to a tab (a click on it), and wait until it is the current one.
 *
 * Example #1: When I go to the "Billing" tab
 * Example #2: And I go to the "Members" tab
 * Example #3: When we go to the "General" tab
 * Example #4: And I go to the "Draft 2" tab
 * Example #5: When I go to the "Security" tab
 */
When(/^(?:I |we )?go to the "([^"]*)" tab$/, async function (label) {
  const found = await tab(this, label);
  if ((await found.getAttribute('aria-disabled')) === 'true') {
    throw friendly({ message: `The "${label}" tab is unavailable.`, hint: 'An unavailable tab cannot be opened.' });
  }
  await press(this, found, `the tab ${label}`);
  await eventually(this, () => found.getAttribute('aria-selected'), (value) => value === 'true', () => ({
    message: `The "${label}" tab did not become the current one.`,
    hint: 'The current tab carries aria-selected="true".',
  }));
});

/**
 * A tab is the current one (aria-selected), or not.
 *
 * Example #1: Then the "Billing" tab should be the current one
 * Example #2: And the "General" tab should not be the current one
 * Example #3: Then the "Draft 3" tab should be the current one
 * Example #4: But the "Members" tab should not be the current one
 * Example #5: Then the "General" tab should be the current one
 */
Then(/^the "([^"]*)" tab should( not)? be the current one$/, async function (label, not) {
  const found = await tab(this, label);
  await eventually(this, () => found.getAttribute('aria-selected'), (value) => (value === 'true') === !not, async () => ({
    message: `Expected the "${label}" tab ${not ? 'not ' : ''}to be the current one${not ? ', but it is' : `; the current one is ${listed(await visible(this.page.getByRole('tab', { selected: true })).allTextContents())}`}.`,
    hint: 'The current tab carries aria-selected="true".',
  }));
});

/**
 * A tab is unavailable (aria-disabled), or not.
 *
 * Example #1: Then the "Archive" tab should be unavailable
 * Example #2: And the "Billing" tab should not be unavailable
 * Example #3: Then the "History" tab should be unavailable
 * Example #4: But the "Members" tab should not be unavailable
 * Example #5: Then the "Archive" tab should be unavailable
 */
Then(/^the "([^"]*)" tab should( not)? be unavailable$/, async function (label, not) {
  const found = await tab(this, label);
  const disabled = (await found.getAttribute('aria-disabled')) === 'true';
  if (disabled === !!not) {
    throw friendly({ message: `Expected the "${label}" tab ${not ? 'not ' : ''}to be unavailable, but it is ${disabled ? '' : 'not '}unavailable.`, hint: 'An unavailable tab carries aria-disabled="true".' });
  }
});

/**
 * The content of a tab (the panel it controls) shows a text, or not.
 *
 * Example #1: Then the content of the "Billing" tab should read "The plan is free."
 * Example #2: And the content of the "General" tab should read "The name and the description"
 * Example #3: Then the content of the "Draft 3" tab should read "Draft 3 is empty."
 * Example #4: But the content of the "Billing" tab should not read "Card ending"
 * Example #5: Then the content of the "Members" tab should read "Three people"
 */
Then(/^the content of the "([^"]*)" tab should( not)? read "([^"]*)"$/, async function (label, not, text) {
  const found = await tab(this, label);
  const panel = await tabPanel(this, found);
  if (!panel || !(await panel.count())) throw friendly({ message: `The "${label}" tab has no content shown.`, hint: 'The content of a tab shows once the tab is the current one.' });
  await eventually(this, () => panel.first().innerText(), (got) => holds(got, text) === !not, (got) => ({
    message: `Expected the content of the "${label}" tab ${not ? 'not ' : ''}to read "${text}". It reads "${clean(got).slice(0, 200)}".`,
    hint: 'Go to the tab first: only the current tab shows its content.',
  }));
});

/**
 * The tabs of the tab bar that holds a tab, in order (separated by commas).
 *
 * Example #1: Then the tab bar of "General" should list "General, Billing, Members, Archive"
 * Example #2: And the tab bar of "Draft 1" should list "Draft 1, Draft 2"
 * Example #3: Then the tab bar of "Draft 2" should list "Draft 2, Draft 3"
 * Example #4: And the tab bar of "Draft 1" should list "Draft 1, Draft 2, Draft 3"
 * Example #5: Then the tab bar of "Profile" should list "Profile, Security"
 */
Then(/^the tab bar of "([^"]*)" should list "([^"]*)"$/, async function (label, list) {
  const wanted = items(list);
  const read = async () => {
    const shown = visible(this.page.getByRole('tablist').filter({ has: this.page.getByRole('tab', { name: exactly(label) }) }));
    if (!(await shown.count())) return [];
    return shown.first().getByRole('tab').allTextContents();
  };
  await eventually(this, read, (got) => got.length === wanted.length && got.every((t, i) => same(t, wanted[i])), (got) => ({
    message: `Expected the tab bar of "${label}" to list ${listed(wanted)}, in that order. It lists ${(got || []).map((t) => `"${clean(t)}"`).join(', ') || '(no tab bar with that tab)'}.`,
    hint: 'A tab bar lists its tabs from the start to the end.',
  }));
});

/**
 * Close a tab of a tab bar whose tabs can be closed (its remove button), and
 * wait until it is gone.
 *
 * Example #1: When I close the "Draft 1" tab
 * Example #2: And I close the "Draft 2" tab
 * Example #3: When we close the "Draft 3" tab
 * Example #4: And I close the "Untitled" tab
 * Example #5: When I close the "Draft 1" tab
 */
When(/^(?:I |we )?close the "([^"]*)" tab$/, async function (label) {
  const found = await tab(this, label);
  const remove = found.locator('xpath=..').getByRole('button', { name: /remove|close/i });
  if (!(await remove.count())) throw friendly({ message: `The "${label}" tab cannot be closed.`, hint: 'A tab that can be closed shows a cross next to its label.' });
  await press(this, remove.first(), `the close button of the tab ${label}`);
  await eventually(this, () => visible(this.page.getByRole('tab', { name: exactly(label) })).count(), (n) => n === 0, () => ({
    message: `The "${label}" tab did not close.`,
    hint: 'The app decides what a closed tab leaves.',
  }));
});

/**
 * Add a tab to the tab bar that holds a tab (its add button).
 *
 * Example #1: When I add a tab to the tab bar of "Draft 1"
 * Example #2: And I add a tab to the tab bar of "Draft 2"
 * Example #3: When we add a tab to the tab bar of "Untitled"
 * Example #4: And I add a tab to the tab bar of "Draft 1"
 * Example #5: When I add a tab to the tab bar of "Query 1"
 */
When(/^(?:I |we )?add a tab to the tab bar of "([^"]*)"$/, async function (label) {
  await tab(this, label);
  const bar = visible(this.page.getByRole('tablist').filter({ has: this.page.getByRole('tab', { name: exactly(label) }) })).first();
  const before = await bar.getByRole('tab').count();
  const add = bar.getByRole('button', { name: /add/i });
  if (!(await add.count())) throw friendly({ message: `The tab bar of "${label}" has no add button.`, hint: 'Tabs can be added to a tab bar that shows a "+" button.' });
  await press(this, add.first(), 'the add button of the tabs');
  await eventually(this, () => bar.getByRole('tab').count(), (n) => n > before, () => ({
    message: `No tab was added to the tab bar of "${label}".`,
    hint: 'The app decides whether a tab can be added.',
  }));
});

/**
 * Choose an entry of a navigation menu by its path ("Settings > Profile"):
 * each submenu on the way is opened (a click for a submenu that opens in
 * place, the pointer over it for one that opens a pop-up layer), then the
 * entry is clicked.
 *
 * Example #1: When I choose "Settings > Profile" in the "Main menu" navigation menu
 * Example #2: And I choose "Users" in the "Main menu" navigation menu
 * Example #3: When we choose "Help > Documentation" in the "Top menu" navigation menu
 * Example #4: And I choose "Files > Upload" in the "Main menu" navigation menu
 * Example #5: When I choose "Help > Support" in the "Top menu" navigation menu
 */
When(/^(?:I |we )?choose "([^"]*)" in the "([^"]*)" navigation menu$/, async function (path, name) {
  const root = await menu(this, name);
  const parts = pathParts(path);
  let scope = root;
  for (let level = 0; level < parts.length; level += 1) {
    const entry = visible(menuEntry(this, scope, parts[level]));
    try {
      await eventually(this, () => entry.count(), (n) => n > 0, () => ({ message: '', hint: '' }), lookup(this));
    } catch {
      const offered = await visible(scope.locator('.ant-menu-title-content')).allTextContents();
      throw friendly({ message: `The "${name}" navigation menu has no entry "${parts.slice(0, level + 1).join(' > ')}".`, hint: `${level ? `"${parts.slice(0, level).join(' > ')}" holds` : 'It shows'} ${listed(offered)}.` });
    }
    const target = entry.first();
    if ((await target.getAttribute('aria-disabled')) === 'true' || (await target.evaluate((node) => !!node.closest('.ant-menu-item-disabled, .ant-menu-submenu-disabled')))) {
      throw friendly({ message: `"${parts[level]}" is unavailable in the "${name}" navigation menu.`, hint: 'An unavailable entry cannot be chosen.' });
    }
    if (level === parts.length - 1) {
      await press(this, target, `the menu entry ${parts[level]}`);
      return;
    }
    if ((await target.getAttribute('aria-haspopup')) !== 'true') {
      throw friendly({ message: `"${parts[level]}" in the "${name}" navigation menu is an entry, not a submenu.`, hint: 'Only a submenu holds entries.' });
    }
    if ((await target.getAttribute('aria-expanded')) !== 'true') {
      const inline = await target.evaluate((node) => !!node.closest('.ant-menu-inline'));
      if (inline) await press(this, target, `the menu entry ${parts[level]}`);
      else await target.hover();
    }
    await eventually(this, () => target.getAttribute('aria-expanded'), (value) => value === 'true', () => ({
      message: `The "${parts[level]}" submenu of the "${name}" navigation menu did not open.`,
      hint: 'A submenu opens with a click (in place) or with the pointer over it (a pop-up layer).',
    }));
    const list = await submenuList(this, target);
    scope = list || root;
    await settled(this, scope);
  }
});

/**
 * The entry of a navigation menu that is marked as the selected one (the page
 * the app shows), or not.
 *
 * Example #1: Then "Profile" should be the selected entry of the "Main menu" navigation menu
 * Example #2: And "Users" should not be the selected entry of the "Main menu" navigation menu
 * Example #3: Then "Documentation" should be the selected entry of the "Top menu" navigation menu
 * Example #4: But "Home" should not be the selected entry of the "Top menu" navigation menu
 * Example #5: Then "Users" should be the selected entry of the "Main menu" navigation menu
 */
Then(/^"([^"]*)" should( not)? be the selected entry of the "([^"]*)" navigation menu$/, async function (label, not, name) {
  const root = await menu(this, name);
  const read = () => this.page.locator('.ant-menu-item-selected').evaluateAll((all, menuId) => all
    .filter((li) => {
      const owner = li.closest('.ant-menu-root');
      const popup = li.closest('.ant-menu-submenu-popup');
      return (owner && owner.getAttribute('data-webship-menu') === menuId) || (!!popup && !owner);
    })
    .map((li) => ((li.querySelector('.ant-menu-title-content') || li).textContent || '').replace(/\s+/g, ' ').trim()), name);
  await root.evaluate((element, menuId) => element.setAttribute('data-webship-menu', menuId), name);
  await eventually(this, read, (selected) => selected.some((s) => same(s, label)) === !not, (selected) => ({
    message: `Expected "${label}" ${not ? 'not ' : ''}to be the selected entry of the "${name}" navigation menu. Selected: ${listed(selected)}.`,
    hint: 'The selected entry is the one the app marks for the page it shows.',
  }));
});

/** The title row of a submenu of a navigation menu. */
async function submenuTitle(world, name, label) {
  const root = await menu(world, name);
  const title = visible(menuEntry(world, root, label)).filter({ has: world.page.locator('xpath=self::*[@aria-haspopup="true"]') });
  if (!(await title.count())) {
    throw friendly({ message: `The "${name}" navigation menu has no submenu "${label}".`, hint: `It shows ${listed(await visible(root.locator('.ant-menu-title-content')).allTextContents())}.` });
  }
  return title.first();
}

/**
 * Open or close a submenu of a navigation menu that opens in place (a click on
 * its title).
 *
 * Example #1: When I expand the "Settings" submenu of the "Main menu" navigation menu
 * Example #2: And I collapse the "Settings" submenu of the "Main menu" navigation menu
 * Example #3: When we expand the "Files" submenu of the "Main menu" navigation menu
 * Example #4: And I collapse the "Files" submenu of the "Main menu" navigation menu
 * Example #5: When I expand the "Reports" submenu of the "Side menu" navigation menu
 */
When(/^(?:I |we )?(expand|collapse) the "([^"]*)" submenu of the "([^"]*)" navigation menu$/, async function (action, label, name) {
  const title = await submenuTitle(this, name, label);
  const want = action === 'expand' ? 'true' : 'false';
  if ((await title.getAttribute('aria-expanded')) !== want) await press(this, title, `the submenu ${label}`);
  await eventually(this, () => title.getAttribute('aria-expanded'), (value) => value === want, () => ({
    message: `The "${label}" submenu of the "${name}" navigation menu did not ${action}.`,
    hint: 'A click on the title of a submenu that opens in place opens or closes it.',
  }));
});

/**
 * A submenu of a navigation menu is expanded or collapsed (aria-expanded of
 * its title).
 *
 * Example #1: Then the "Settings" submenu of the "Main menu" navigation menu should be expanded
 * Example #2: And the "Files" submenu of the "Main menu" navigation menu should be collapsed
 * Example #3: Then the "Help" submenu of the "Top menu" navigation menu should be collapsed
 * Example #4: And the "Settings" submenu of the "Main menu" navigation menu should be collapsed
 * Example #5: Then the "Files" submenu of the "Main menu" navigation menu should be expanded
 */
Then(/^the "([^"]*)" submenu of the "([^"]*)" navigation menu should be (expanded|collapsed)$/, async function (label, name, state) {
  const title = await submenuTitle(this, name, label);
  const want = state === 'expanded' ? 'true' : 'false';
  await eventually(this, () => title.getAttribute('aria-expanded'), (value) => (value || 'false') === want, (value) => ({
    message: `Expected the "${label}" submenu of the "${name}" navigation menu to be ${state}, but it is ${value === 'true' ? 'expanded' : 'collapsed'}.`,
    hint: 'The title of a submenu carries aria-expanded.',
  }));
});

/**
 * An entry of a navigation menu (by its path) is unavailable, or not.
 *
 * Example #1: Then "Settings > Billing" should be unavailable in the "Main menu" navigation menu
 * Example #2: And "Settings > Profile" should not be unavailable in the "Main menu" navigation menu
 * Example #3: Then "Users" should not be unavailable in the "Main menu" navigation menu
 * Example #4: And "Help > Support" should not be unavailable in the "Top menu" navigation menu
 * Example #5: Then "Reports > Export" should be unavailable in the "Side menu" navigation menu
 */
Then(/^"([^"]*)" should( not)? be unavailable in the "([^"]*)" navigation menu$/, async function (path, not, name) {
  const root = await menu(this, name);
  const parts = pathParts(path);
  let scope = root;
  let target = null;
  for (let level = 0; level < parts.length; level += 1) {
    const entry = visible(menuEntry(this, scope, parts[level]));
    await eventually(this, () => entry.count(), (n) => n > 0, async () => ({
      message: `The "${name}" navigation menu has no entry "${parts.slice(0, level + 1).join(' > ')}".`,
      hint: `It shows ${listed(await visible(scope.locator('.ant-menu-title-content')).allTextContents())}.`,
    }));
    target = entry.first();
    if (level < parts.length - 1) {
      if ((await target.getAttribute('aria-expanded')) !== 'true') {
        if (await target.evaluate((node) => !!node.closest('.ant-menu-inline'))) await press(this, target, `the menu entry ${parts[level]}`);
        else await target.hover();
      }
      await eventually(this, () => target.getAttribute('aria-expanded'), (value) => value === 'true', () => ({ message: `The "${parts[level]}" submenu did not open.`, hint: 'A submenu opens with a click or with the pointer over it.' }));
      scope = (await submenuList(this, target)) || root;
    }
  }
  const disabled = (await target.getAttribute('aria-disabled')) === 'true' || (await target.evaluate((node) => !!node.closest('.ant-menu-item-disabled, .ant-menu-submenu-disabled')));
  if (disabled === !!not) {
    throw friendly({ message: `Expected "${path}" ${not ? 'not ' : ''}to be unavailable in the "${name}" navigation menu, but it is ${disabled ? '' : 'not '}unavailable.`, hint: 'An unavailable entry carries aria-disabled="true".' });
  }
});

/**
 * The entries of the first level of a navigation menu, in order (separated by
 * commas).
 *
 * Example #1: Then the "Top menu" navigation menu should list "Home, Help"
 * Example #2: And the "Main menu" navigation menu should list "Sign up, Pickers, Users, Windows, Feedback, Project tabs, Files, Settings"
 * Example #3: Then the "Side menu" navigation menu should list "Dashboard, Reports"
 * Example #4: And the "Top menu" navigation menu should list "Home, Help"
 * Example #5: Then the "Account menu" navigation menu should list "Profile, Sign out"
 */
Then(/^the "([^"]*)" navigation menu should list "([^"]*)"$/, async function (name, list) {
  const wanted = items(list);
  const root = await menu(this, name);
  const read = () => root.evaluate((element) => [...element.children]
    .filter((li) => li.getAttribute('aria-hidden') !== 'true' && !li.classList.contains('ant-menu-overflow-item-rest') && (li.matches('[role=menuitem]') || li.querySelector(':scope > [role=menuitem]')))
    .map((li) => ((li.querySelector('.ant-menu-title-content') || li).textContent || '').replace(/\s+/g, ' ').trim()));
  await eventually(this, read, (got) => got.length === wanted.length && got.every((t, i) => same(t, wanted[i])), (got) => ({
    message: `Expected the "${name}" navigation menu to list ${listed(wanted)}, in that order. It lists ${(got || []).map((t) => `"${t}"`).join(', ')}.`,
    hint: 'Only the first level is read; a narrow window can fold entries into "…".',
  }));
});
