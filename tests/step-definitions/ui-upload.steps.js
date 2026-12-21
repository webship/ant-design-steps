'use strict';

// Uploads: a file chosen with the upload button (or the drop area a person
// clicks), the way a person does it (the file chooser the button opens), and
// the list of files under it with the state of each one (uploading, uploaded,
// failed), and its remove button.
//
// A file is looked for, in order: at the path given (from the folder the suite
// runs in), in tests/fixtures/ of the project, and in tests/fixtures/ of this
// pack (notes.txt, report.pdf, picture.png, fail-notes.txt).

const fs = require('fs');
const path = require('path');
const { When, Then } = require('@cucumber/cucumber');
const { friendly } = require('webship-js/tests/step-definitions/webship');
const {
  budget,
  press,
  listed,
  same,
  count,
  exactly,
  eventually,
  visible,
  uploadItems,
  named,
} = require('./ui-helpers');

const PACK_FIXTURES = path.resolve(__dirname, '..', 'fixtures');
const STATES = { 'be uploaded': 'done', 'have failed to upload': 'error' };

/** The path of a file a step names. */
function fixture(name) {
  const candidates = [path.resolve(process.cwd(), name), path.resolve(process.cwd(), 'tests', 'fixtures', name), path.join(PACK_FIXTURES, name)];
  const found = candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  if (!found) {
    throw friendly({
      message: `The file "${name}" was not found.`,
      hint: `It is looked for at ${candidates.join(', ')}. The pack ships ${listed(fs.existsSync(PACK_FIXTURES) ? fs.readdirSync(PACK_FIXTURES) : [])}.`,
    });
  }
  return found;
}

/**
 * Upload files (separated by commas) with an upload button, or with the drop
 * area that reads a text (a click on it opens the same file chooser). The
 * file chooser the page opens gets the files.
 *
 * Example #1: When I upload "notes.txt" with the "Select files" button
 * Example #2: And I upload "notes.txt, report.pdf" with the "Select files" button
 * Example #3: When we upload "report.pdf" with the "Click or drag files here to upload" drop area
 * Example #4: And I upload "fail-notes.txt" with the "Select files" button
 * Example #5: When I upload "picture.png" with the "Select files" button
 */
When(/^(?:I |we )?upload "([^"]*)" with the "([^"]*)" (button|drop area)$/, async function (names, label, kind) {
  const files = names.split(',').map((name) => name.trim()).filter(Boolean).map(fixture);
  const page = this.page;
  const target = kind === 'button'
    ? visible(named(page, label))
    : visible(page.locator('.ant-upload-drag').filter({ hasText: label }));
  try {
    await eventually(this, () => target.count(), (n) => n > 0, () => ({ message: '', hint: '' }));
  } catch {
    throw friendly({
      message: `The page shows no ${kind} "${label}".`,
      hint: kind === 'button' ? `The buttons shown: ${listed(await visible(page.getByRole('button')).allTextContents())}.` : 'A drop area is found by a text it shows.',
    });
  }
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: budget(this) }), press(this, target.first(), `the ${kind} ${label}`)]).catch((error) => {
    throw friendly({ message: `The ${kind} "${label}" opened no file chooser.`, hint: 'An upload button opens the file chooser of the browser when it is clicked; a disabled one does not.', cause: error });
  });
  await chooser.setFiles(files);
});

/**
 * A file is in the upload list, uploaded or failed. Waits for the upload to
 * end.
 *
 * Example #1: Then the file "notes.txt" should be uploaded
 * Example #2: And the file "fail-notes.txt" should have failed to upload
 * Example #3: Then the file "report.pdf" should be uploaded
 * Example #4: And the file "notes.txt" should be uploaded
 * Example #5: Then the file "fail-report.pdf" should have failed to upload
 */
Then(/^the file "([^"]*)" should (be uploaded|have failed to upload)$/, async function (name, state) {
  const wanted = STATES[state];
  await eventually(this, () => uploadItems(this), (list) => list.some((item) => same(item.name, name) && item.status === wanted), (list) => {
    const item = (list || []).find((i) => same(i.name, name));
    return {
      message: item
        ? `Expected the file "${name}" to ${state}, but it is ${({ done: 'uploaded', error: 'failed', uploading: 'still uploading' })[item.status] || item.status}.`
        : `The upload list shows no file "${name}". It shows ${listed((list || []).map((i) => i.name))}.`,
      hint: 'A file the app refuses before the upload (its type, its size) never enters the list: the app says why in a message.',
    };
  });
});

/**
 * A file is not in the upload list (it was refused before the upload, or
 * removed).
 *
 * Example #1: Then the file "picture.png" should not be in the upload list
 * Example #2: And the file "notes.txt" should not be in the upload list
 * Example #3: Then the file "report.pdf" should not be in the upload list
 * Example #4: And the file "big.pdf" should not be in the upload list
 * Example #5: Then the file "fail-notes.txt" should not be in the upload list
 */
Then(/^the file "([^"]*)" should not be in the upload list$/, async function (name) {
  await eventually(this, () => uploadItems(this), (list) => !list.some((item) => same(item.name, name)), () => ({
    message: `Expected the file "${name}" not to be in the upload list, but it is.`,
    hint: 'Its remove button takes a file out of the list.',
  }));
});

/**
 * How many files the upload lists of the page show.
 *
 * Example #1: Then the upload list should hold 2 files
 * Example #2: And the upload list should hold no files
 * Example #3: Then the upload list should hold 1 file
 * Example #4: And the upload list should hold 3 files
 * Example #5: Then the upload list should hold no files
 */
Then(/^the upload list should hold (\d+|no) files?$/, async function (number) {
  const wanted = count(number);
  await eventually(this, () => uploadItems(this), (list) => list.length === wanted, (list) => ({
    message: `Expected the upload list to hold ${wanted || 'no'} file${wanted === 1 ? '' : 's'}, but it holds ${(list || []).length}: ${listed((list || []).map((i) => i.name))}.`,
    hint: 'Files refused before the upload are not listed.',
  }));
});

/**
 * Remove a file from the upload list (its remove button).
 *
 * Example #1: When I remove the file "notes.txt" from the upload list
 * Example #2: And I remove the file "fail-notes.txt" from the upload list
 * Example #3: When we remove the file "report.pdf" from the upload list
 * Example #4: And I remove the file "notes.txt" from the upload list
 * Example #5: When I remove the file "summary.pdf" from the upload list
 */
When(/^(?:I |we )?remove the file "([^"]*)" from the upload list$/, async function (name) {
  await eventually(this, () => uploadItems(this), (list) => list.some((item) => same(item.name, name)), (list) => ({
    message: `The upload list shows no file "${name}". It shows ${listed((list || []).map((i) => i.name))}.`,
    hint: 'A file is listed once it was chosen.',
  }));
  const item = visible(this.page.locator('.ant-upload-list-item').filter({ has: this.page.locator('.ant-upload-list-item-name', { hasText: exactly(name) }) })).last();
  await item.hover();
  const remove = item.getByRole('button', { name: /remove|delete/i }).or(item.locator('[title="Remove file"]'));
  if (!(await remove.count())) throw friendly({ message: `The file "${name}" has no remove button.`, hint: 'The app can keep files from being removed.' });
  await press(this, remove.first(), `the remove button of ${name}`);
});
