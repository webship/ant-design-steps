'use strict';

// Windows and drawers (role dialog, named by their title), the questions an
// app asks before an action (a confirmation window, or a small confirmation
// next to its button), pop-up messages at the top of the page and notices in
// its corner (role alert). Every check waits for the opening or closing
// motion of the layer to end.

const { When, Then } = require('@cucumber/cucumber');
const { friendly } = require('webship-js/tests/step-definitions/webship');
const {
  goneBudget,
  noticeTime,
  waitOut,
  press,
  budget,
  clean,
  listed,
  same,
  holds,
  exactly,
  eventually,
  visible,
  one,
  settled,
  dialog,
  dialogNames,
  openDialog,
  questions,
  question,
  messages,
  notices,
  notice,
  named,
} = require('./ui-helpers');

/** Whether a window or drawer of that title is visible. */
async function isOpen(world, name, kind) {
  return (await visible(dialog(world, name, kind)).count()) > 0;
}

/**
 * Open a window or a drawer with a button (or a link) of the page, and wait
 * until it is open.
 *
 * Example #1: When I open the "Edit profile" window with the "Edit profile" button
 * Example #2: And I open the "Filters" drawer with the "Open filters" button
 * Example #3: When we open the "New user" window with the "Add user" button
 * Example #4: And I open the "Details" drawer with the "Show details" link
 * Example #5: When I open the "Settings" drawer with the "Settings" button
 */
When(/^(?:I |we )?open the "([^"]*)" (window|drawer) with the "([^"]*)" (button|link)$/, async function (name, kind, label, role) {
  const control = await one(this, named(this.page, label, role), async () => ({
    message: `The page shows no ${role} "${label}".`,
    hint: `The ${role}s shown: ${listed(await visible(this.page.getByRole(role)).allTextContents())}.`,
  }));
  await press(this, control, label);
  await openDialog(this, name, kind);
});

/**
 * A window or a drawer is open (visible, its opening motion over), or not
 * (gone, its closing motion over).
 *
 * Example #1: Then the "Edit profile" window should be open
 * Example #2: And the "Edit profile" window should not be open
 * Example #3: Then the "Filters" drawer should be open
 * Example #4: But the "Filters" drawer should not be open
 * Example #5: Then the "New user" window should be open
 */
Then(/^the "([^"]*)" (window|drawer) should( not)? be open$/, async function (name, kind, not) {
  if (!not) {
    await openDialog(this, name, kind);
    return;
  }
  await eventually(this, () => isOpen(this, name, kind), (open) => !open, () => ({
    message: `Expected the "${name}" ${kind} not to be open, but it is.`,
    hint: 'A window closes with its close button, Escape, or a button of its footer.',
  }));
});

/**
 * A window or a drawer shows a text (in its body), or not.
 *
 * Example #1: Then the "Delete user" window should read "This cannot be undone."
 * Example #2: And the "Filters" drawer should read "Filters narrow the list of projects."
 * Example #3: Then the "Edit profile" window should not read "Please enter a name."
 * Example #4: And the "Edit profile" window should read "Please enter a name."
 * Example #5: Then the "Filters" drawer should not read "No filters"
 */
Then(/^the "([^"]*)" (window|drawer) should( not)? read "([^"]*)"$/, async function (name, kind, not, text) {
  const found = await openDialog(this, name, kind);
  await eventually(this, () => found.innerText(), (got) => holds(got, text) === !not, (got) => ({
    message: `Expected the "${name}" ${kind} ${not ? 'not ' : ''}to read "${text}". It reads "${clean(got).slice(0, 200)}".`,
    hint: `Only the ${kind} itself is read, not the page under it.`,
  }));
});

/**
 * Press a button of a window or a drawer (its footer, its header, its body).
 *
 * Example #1: When I press "Save" in the "Edit profile" window
 * Example #2: And I press "Apply" in the "Filters" drawer
 * Example #3: When we press "Cancel" in the "Edit profile" window
 * Example #4: And I press "Delete" in the "Delete user" window
 * Example #5: When I press "Reset" in the "Filters" drawer
 */
When(/^(?:I |we )?press "([^"]*)" in the "([^"]*)" (window|drawer)$/, async function (label, name, kind) {
  const found = await openDialog(this, name, kind);
  const button = visible(named(found, label));
  if (!(await button.count())) {
    throw friendly({ message: `The "${name}" ${kind} has no "${label}" button.`, hint: `Its buttons: ${listed(await visible(found.getByRole('button')).evaluateAll((all) => all.map((b) => b.getAttribute('aria-label') || b.textContent)))}.` });
  }
  await press(this, button.first(), label);
});

/**
 * Close a window or a drawer: with its close button (the cross), with Escape,
 * or with a click outside it (on the mask). Waits until it is gone.
 *
 * Example #1: When I close the "Edit profile" window
 * Example #2: And I close the "Filters" drawer
 * Example #3: When we close the "Edit profile" window with Escape
 * Example #4: And I close the "Filters" drawer with a click outside it
 * Example #5: When I close the "Filters" drawer with Escape
 */
When(/^(?:I |we )?close the "([^"]*)" (window|drawer)( with Escape| with a click outside it)?$/, async function (name, kind, how) {
  const found = await openDialog(this, name, kind);
  if (!how) {
    const close = visible(named(found, 'Close'));
    if (!(await close.count())) throw friendly({ message: `The "${name}" ${kind} has no close button.`, hint: 'Close it with Escape or a button of its own.' });
    await press(this, close.first(), 'Close');
  } else if (how.includes('Escape')) {
    await found.press('Escape');
  } else {
    const box = await found.boundingBox();
    const size = this.page.viewportSize() || { width: 1280, height: 720 };
    // A point of the mask: beside the window, on the side with the most room.
    const x = box && box.x > size.width - (box.x + box.width) ? Math.max(5, box.x / 2) : Math.min(size.width - 5, box ? box.x + box.width + (size.width - box.x - box.width) / 2 : 5);
    await this.page.mouse.click(x, Math.min(size.height - 5, box ? box.y + 20 : 5));
  }
  await eventually(this, () => isOpen(this, name, kind), (open) => !open, () => ({
    message: `The "${name}" ${kind} did not close${how ? how.replace('with', ' with') : ''}.`,
    hint: 'A window can refuse to close with Escape or a click outside it when the app says so.',
  }));
});

/**
 * The focus is inside a window or a drawer (it keeps the keyboard in it while
 * it is open).
 *
 * Example #1: Then the focus should be in the "Edit profile" window
 * Example #2: And the focus should be in the "Filters" drawer
 * Example #3: Then the focus should be in the "New user" window
 * Example #4: And the focus should be in the "Delete user" window
 * Example #5: Then the focus should be in the "Details" drawer
 */
Then(/^the focus should be in the "([^"]*)" (window|drawer)$/, async function (name, kind) {
  const found = await openDialog(this, name, kind);
  const root = found.locator('xpath=ancestor-or-self::*[contains(concat(" ", normalize-space(@class), " "), " ant-modal-wrap ") or contains(concat(" ", normalize-space(@class), " "), " ant-drawer ")][1]');
  const scope = (await root.count()) ? root.first() : found;
  await eventually(this, () => scope.evaluate((element) => element.contains(document.activeElement)), (inside) => inside, async () => ({
    message: `Expected the focus to be in the "${name}" ${kind}, but it is on ${await this.page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}${a.id ? `#${a.id}` : ''}` : 'nothing'; })}.`,
    hint: 'An open window takes the focus and keeps it until it closes.',
  }));
});

/**
 * The app asks a question before an action (a confirmation window, or a small
 * confirmation next to its button), by the question's title; or it does not
 * (any more).
 *
 * Example #1: Then the question "Delete the project?" should be asked
 * Example #2: And the question "Archive this project?" should be asked
 * Example #3: Then the question "Delete the project?" should not be asked
 * Example #4: But the question "Delete the user?" should not be asked
 * Example #5: Then the question "Delete the user?" should be asked
 */
Then(/^the question "([^"]*)" should( not)? be asked$/, async function (title, not) {
  if (!not) {
    await question(this, title);
    return;
  }
  const asked = visible(questions(this).filter({ has: this.page.locator('.ant-modal-confirm-title, .ant-popconfirm-title', { hasText: exactly(title) }) }));
  await eventually(this, () => asked.count(), (n) => n === 0, () => ({
    message: `Expected the question "${title}" not to be asked, but it is.`,
    hint: 'A question goes away once it is answered.',
  }));
});

/**
 * The text a question shows under its title (what the action will do).
 *
 * Example #1: Then the question "Delete the project?" should say "The project and its files will be removed."
 * Example #2: And the question "Delete the user?" should say "Ada Lovelace will be removed."
 * Example #3: Then the question "Leave the page?" should say "Your changes are not saved."
 * Example #4: And the question "Delete the project?" should say "its files"
 * Example #5: Then the question "Delete the user?" should say "will be removed"
 */
Then(/^the question "([^"]*)" should say "([^"]*)"$/, async function (title, text) {
  const found = await question(this, title);
  await eventually(this, () => found.innerText(), (got) => holds(got, text), (got) => ({
    message: `Expected the question "${title}" to say "${text}". It says "${clean(got)}".`,
    hint: 'The text of a question is read with its title and its buttons.',
  }));
});

/**
 * Answer a question with one of its buttons (for example "OK", "Yes",
 * "Cancel", or the app's own words). Waits until the question is gone.
 *
 * Example #1: When I answer "Delete" to the question "Delete the project?"
 * Example #2: And I answer "Keep it" to the question "Delete the project?"
 * Example #3: When we answer "Yes" to the question "Archive this project?"
 * Example #4: And I answer "No" to the question "Delete the user?"
 * Example #5: When I answer "Yes" to the question "Delete the user?"
 */
When(/^(?:I |we )?answer "([^"]*)" to the question "([^"]*)"$/, async function (label, title) {
  const found = await question(this, title);
  const button = visible(named(found, label));
  if (!(await button.count())) {
    throw friendly({ message: `The question "${title}" has no answer "${label}".`, hint: `Its answers: ${listed(await visible(found.getByRole('button')).allTextContents())}.` });
  }
  await press(this, button.first(), label);
  const asked = visible(questions(this).filter({ has: this.page.locator('.ant-modal-confirm-title, .ant-popconfirm-title', { hasText: exactly(title) }) }));
  await eventually(this, () => asked.count(), (n) => n === 0, () => ({
    message: `The question "${title}" stayed after the answer "${label}".`,
    hint: 'An answer that starts a slow action keeps the question until the action ends.',
  }));
});

/**
 * A pop-up message shows at the top of the page (of a type, if one is named:
 * success, error, warning, info or loading).
 *
 * Example #1: Then the message "Changes saved" should pop up
 * Example #2: And the success message "Profile saved" should pop up
 * Example #3: Then the error message "The server did not answer" should pop up
 * Example #4: And the loading message "Saving the report" should pop up
 * Example #5: Then the warning message "Your trial ends soon" should pop up
 */
Then(/^the (?:(success|error|warning|info|loading) )?message "([^"]*)" should pop up$/, async function (type, text) {
  await eventually(this, () => messages(this), (list) => list.some((m) => holds(m.text, text) && (!type || m.type === type)), (list) => ({
    message: `Expected the ${type ? `${type} ` : ''}message "${text}" to pop up. The messages shown: ${(list || []).length ? (list || []).map((m) => `"${m.text}" (${m.type || 'no type'})`).join(', ') : '(none)'}.`,
    hint: 'A message shows for a few seconds after the action, then goes away by itself.',
  }));
});

/**
 * A pop-up message goes away by itself (it is shown, then gone without a click;
 * waited on for up to timeouts.page, 30 seconds by default).
 *
 * Example #1: Then the message "Changes saved" should go away by itself
 * Example #2: And the message "Report saved" should go away by itself
 * Example #3: Then the message "Profile saved" should go away by itself
 * Example #4: And the message "The server did not answer" should go away by itself
 * Example #5: Then the message "Project archived" should go away by itself
 */
Then(/^the message "([^"]*)" should go away by itself$/, async function (text) {
  await eventually(this, () => messages(this), (list) => list.some((m) => holds(m.text, text)), (list) => ({
    message: `The message "${text}" is not shown. The messages shown: ${listed((list || []).map((m) => m.text))}.`,
    hint: 'Check it while it is shown: right after the action.',
  }));
  await eventually(this, () => messages(this), (list) => !list.some((m) => holds(m.text, text)), () => ({
    message: `The message "${text}" did not go away by itself.`,
    hint: 'A message with no time limit stays until the app takes it away.',
  }), goneBudget(this));
});

/**
 * No pop-up message is shown (any more).
 *
 * Example #1: Then no message should pop up
 * Example #2: And no message should pop up
 * Example #3: Then no message should pop up
 * Example #4: But no message should pop up
 * Example #5: Then no message should pop up
 */
Then(/^no message should pop up$/, async function () {
  await eventually(this, () => messages(this), (list) => list.length === 0, (list) => ({
    message: `Expected no message, but ${listed((list || []).map((m) => m.text))} ${(list || []).length === 1 ? 'is' : 'are'} shown.`,
    hint: 'Messages go away by themselves after a few seconds.',
  }));
});

/**
 * A notice shows in the corner of the page, by its title (of a type, if one is
 * named), with a text in its description if one is given.
 *
 * Example #1: Then the notice "New comment" should pop up
 * Example #2: And the info notice "New comment" should pop up saying "Ada commented on your post."
 * Example #3: Then the error notice "Backup failed" should pop up saying "The disk is full."
 * Example #4: And the notice "Invitation" should pop up saying "Ben invited you"
 * Example #5: Then the success notice "Export ready" should pop up
 */
Then(/^the (?:(success|error|warning|info) )?notice "([^"]*)" should pop up(?: saying "([^"]*)")?$/, async function (type, title, text) {
  await eventually(this, () => notices(this), (list) => list.some((n) => same(n.title, title) && (!type || n.type === type) && (!text || holds(n.description, text))), (list) => ({
    message: `Expected the ${type ? `${type} ` : ''}notice "${title}"${text ? ` saying "${text}"` : ''} to pop up. The notices shown: ${(list || []).length ? (list || []).map((n) => `"${n.title}" (${n.type || 'no type'}): "${n.description}"`).join(', ') : '(none)'}.`,
    hint: 'A notice shows in a corner of the page; most go away by themselves after a few seconds.',
  }));
});

/**
 * A notice goes away by itself, or stays until it is closed (still shown after
 * five seconds: the time a notice that goes away by itself has at most, by
 * default).
 *
 * Example #1: Then the notice "New comment" should go away by itself
 * Example #2: And the notice "Backup failed" should stay until it is closed
 * Example #3: Then the notice "Invitation" should stay until it is closed
 * Example #4: And the notice "Export ready" should go away by itself
 * Example #5: Then the notice "New comment" should go away by itself
 */
Then(/^the notice "([^"]*)" should (go away by itself|stay until it is closed)$/, async function (title, how) {
  await notice(this, title);
  if (how.startsWith('go')) {
    await eventually(this, () => notices(this), (list) => !list.some((n) => same(n.title, title)), () => ({
      message: `The notice "${title}" did not go away by itself.`,
      hint: 'A notice kept until it is closed has a close button.',
    }), goneBudget(this));
    return;
  }
  // The one wall-clock wait of the pack (rule 1.8 of the steps standard): a notice that stays until it is closed is
  // told from one that goes away by itself only by watching it for longer than the time the latter stays
  // (worldParameters.ui.noticeTime, WEBSHIP_UI_NOTICE_TIME; 5 seconds by default).
  await waitOut(this, noticeTime(this), 'the time a notice that goes away by itself stays');
  const list = await notices(this);
  if (!list.some((n) => same(n.title, title))) {
    throw friendly({ message: `The notice "${title}" went away by itself.`, hint: 'A notice that goes away by itself has a time; one kept until closed has none.' });
  }
});

/**
 * Close a notice with its close button, and wait until it is gone.
 *
 * Example #1: When I close the notice "Backup failed"
 * Example #2: And I close the notice "New comment"
 * Example #3: When we close the notice "Invitation"
 * Example #4: And I close the notice "Export ready"
 * Example #5: When I close the notice "Backup failed"
 */
When(/^(?:I |we )?close the notice "([^"]*)"$/, async function (title) {
  const found = await notice(this, title);
  const close = named(found, 'Close');
  if (!(await close.count())) throw friendly({ message: `The notice "${title}" has no close button.`, hint: 'Some notices close only by themselves.' });
  await press(this, close.first(), 'Close');
  await eventually(this, () => notices(this), (list) => !list.some((n) => same(n.title, title)), () => ({
    message: `The notice "${title}" did not close.`,
    hint: 'The close button is the cross in its corner.',
  }));
});

/**
 * Press a button of a notice (its actions).
 *
 * Example #1: When I press "Accept" in the notice "Invitation"
 * Example #2: And I press "Undo" in the notice "Message deleted"
 * Example #3: When we press "Retry" in the notice "Backup failed"
 * Example #4: And I press "Open" in the notice "Export ready"
 * Example #5: When I press "Accept" in the notice "Invitation"
 */
When(/^(?:I |we )?press "([^"]*)" in the notice "([^"]*)"$/, async function (label, title) {
  const found = await notice(this, title);
  await settled(this, found);
  const button = visible(named(found, label));
  if (!(await button.count())) {
    throw friendly({ message: `The notice "${title}" has no "${label}" button.`, hint: `Its buttons: ${listed(await visible(found.getByRole('button')).evaluateAll((all) => all.map((b) => b.getAttribute('aria-label') || b.textContent)))}.` });
  }
  await press(this, button.first(), label);
});

