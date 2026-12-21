'use strict';

// Form items: entering a value in a form item found by its label, and the
// validation a form item reports under its field (its error messages, its
// warnings, its help text, whether it is marked invalid or required), one
// form item at a time or for a whole form.

const { When, Then } = require('@cucumber/cucumber');
const { friendly } = require('webship-js/tests/step-definitions/webship');
const {
  type,
  clean,
  listed,
  holds,
  count,
  eventually,
  formItem,
  formControl,
  formItemState,
} = require('./ui-helpers');

/**
 * Type a value in the field of a form item (a text box, a password, a number,
 * a text area), found by the label of the form item. What the field held
 * before is replaced. An empty value empties the field.
 *
 * Example #1: When I enter "ada" in the "User name" form item
 * Example #2: And I enter "ada@example.com" in the "Email" form item
 * Example #3: When we enter "Correct.Horse.42" in the "Password" form item
 * Example #4: And I enter "" in the "Full name" form item
 * Example #5: When I enter "17" in the "Age" form item
 */
When(/^(?:I |we )?enter "([^"]*)" in the "([^"]*)" form item$/, async function (value, label) {
  const item = await formItem(this, label);
  const control = await formControl(this, item);
  if (!(await control.count())) {
    throw friendly({ message: `The form item "${label}" has no field to type in.`, hint: 'Choices (select boxes, pickers) have steps of their own.' });
  }
  await type(this, control, value, label);
  // A form checks a field when it changes; leaving it checks fields that check on blur.
  await control.blur();
});

/**
 * A form item shows a message under its field: an error or a warning of its
 * validation, as a person reads it.
 *
 * Example #1: Then the "User name" form item should report "Please enter a user name."
 * Example #2: And the "Email" form item should report "This is not a valid email address."
 * Example #3: Then the "Confirm password" form item should report "The two passwords do not match."
 * Example #4: And the "I accept the terms" form item should report "Please accept the terms."
 * Example #5: Then the "Age" form item should report "The age must be between 18 and 120."
 */
Then(/^the "([^"]*)" form item should report "([^"]*)"$/, async function (label, text) {
  const item = await formItem(this, label);
  await eventually(this, () => formItemState(item), (state) => [...state.errors, ...state.warnings].some((message) => holds(message, text)), (state) => ({
    message: `Expected the form item "${label}" to report "${text}". It reports ${listed(state ? [...state.errors, ...state.warnings] : [])}.`,
    hint: 'A form item reports its validation once the form is sent, or once its field changes.',
  }));
});

/**
 * A form item shows no message of its validation (no error, no warning).
 *
 * Example #1: Then the "User name" form item should report no problem
 * Example #2: And the "Email" form item should report no problem
 * Example #3: Then the "Confirm password" form item should report no problem
 * Example #4: And the "Country" form item should report no problem
 * Example #5: Then the "Website" form item should report no problem
 */
Then(/^the "([^"]*)" form item should report no problem$/, async function (label) {
  const item = await formItem(this, label);
  await eventually(this, () => formItemState(item), (state) => !state.errors.length && !state.warnings.length, (state) => ({
    message: `Expected the form item "${label}" to report no problem, but it reports ${listed(state ? [...state.errors, ...state.warnings] : [])}.`,
    hint: 'A message stays until the field holds a value its rules accept.',
  }));
});

/**
 * A form item is marked invalid (its field carries aria-invalid, its error is
 * shown), or not.
 *
 * Example #1: Then the "User name" form item should be invalid
 * Example #2: And the "Email" form item should not be invalid
 * Example #3: Then the "Password" form item should be invalid
 * Example #4: But the "Website" form item should not be invalid
 * Example #5: Then the "Birthday" form item should be invalid
 */
Then(/^the "([^"]*)" form item should( not)? be invalid$/, async function (label, not) {
  const item = await formItem(this, label);
  await eventually(this, () => formItemState(item), (state) => state.invalid === !not, (state) => ({
    message: `Expected the form item "${label}" ${not ? 'not ' : ''}to be invalid, but it is ${state && state.invalid ? '' : 'not '}invalid${state && state.errors.length ? ` (${listed(state.errors)})` : ''}.`,
    hint: 'A form item is invalid while one of its rules refuses its value; a warning does not make it invalid.',
  }));
});

/**
 * A form item shows a warning (a rule that only warns: the form can still be
 * sent).
 *
 * Example #1: Then the "Website" form item should warn "This does not look like a web address."
 * Example #2: And the "Password" form item should warn "This password is weak."
 * Example #3: Then the "Phone" form item should warn "Add the country code."
 * Example #4: And the "Website" form item should warn "does not look like"
 * Example #5: Then the "Nickname" form item should warn "This name is taken."
 */
Then(/^the "([^"]*)" form item should warn "([^"]*)"$/, async function (label, text) {
  const item = await formItem(this, label);
  await eventually(this, () => formItemState(item), (state) => state.warnings.some((message) => holds(message, text)), (state) => ({
    message: `Expected the form item "${label}" to warn "${text}". Its warnings: ${listed(state ? state.warnings : [])}; its errors: ${listed(state ? state.errors : [])}.`,
    hint: 'A warning comes from a rule that only warns; an error is reported with "should report".',
  }));
});

/**
 * A form item is marked as required (its label carries the required mark, its
 * field aria-required), or not.
 *
 * Example #1: Then the "User name" form item should be required
 * Example #2: And the "Age" form item should not be required
 * Example #3: Then the "Email" form item should be required
 * Example #4: But the "Website" form item should not be required
 * Example #5: Then the "Country" form item should be required
 */
Then(/^the "([^"]*)" form item should( not)? be required$/, async function (label, not) {
  const item = await formItem(this, label);
  const state = await formItemState(item);
  if (state.required === !!not) {
    throw friendly({
      message: `Expected the form item "${label}" ${not ? 'not ' : ''}to be required, but it is ${state.required ? '' : 'not '}required.`,
      hint: 'A required form item marks its label and gives its field aria-required="true".',
    });
  }
});

/**
 * A form item shows a help text under its field (the text that is always
 * there, not a message of the validation).
 *
 * Example #1: Then the "User name" form item should have the help text "Three letters or more."
 * Example #2: And the "Password" form item should have the help text "At least 8 characters."
 * Example #3: Then the "Email" form item should have the help text "We never share it."
 * Example #4: And the "User name" form item should have the help text "Three letters"
 * Example #5: Then the "Phone" form item should have the help text "With the country code."
 */
Then(/^the "([^"]*)" form item should have the help text "([^"]*)"$/, async function (label, text) {
  const item = await formItem(this, label);
  await eventually(this, () => formItemState(item), (state) => state.help.some((help) => holds(help, text)), (state) => ({
    message: `Expected the form item "${label}" to have the help text "${text}". Its help texts: ${listed(state ? state.help : [])}.`,
    hint: 'A help text is the extra text under a field; messages of the validation are checked with "should report".',
  }));
});

/**
 * How many form items of a form report a problem (an error), the form found by
 * its name (aria-label, or its name attribute).
 *
 * Example #1: Then the "Create an account" form should have 6 invalid items
 * Example #2: And the "Create an account" form should have no invalid items
 * Example #3: Then the "profile" form should have 1 invalid item
 * Example #4: And the "Edit profile" form should have no invalid items
 * Example #5: Then the "sign-up" form should have 2 invalid items
 */
Then(/^the "([^"]*)" form should have (\d+|no) invalid items?$/, async function (name, number) {
  const forms = this.page.locator('form.ant-form');
  const index = await forms.evaluateAll((list, wanted) => list.findIndex((f) => {
    const norm = (value) => String(value || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const labelled = f.getAttribute('aria-labelledby') && document.getElementById(f.getAttribute('aria-labelledby'));
    return f.offsetParent !== null && [f.getAttribute('aria-label'), f.getAttribute('name'), f.id, labelled && labelled.textContent].some((n) => norm(n) === norm(wanted));
  }), name);
  if (index < 0) {
    const names = await forms.evaluateAll((list) => list.filter((f) => f.offsetParent !== null).map((f) => f.getAttribute('aria-label') || f.getAttribute('name') || f.id));
    throw friendly({ message: `The page shows no form "${name}".`, hint: `A form is found by its aria-label, its name or its id. The forms: ${listed(names)}.` });
  }
  const form = forms.nth(index);
  const wanted = count(number);
  const read = () => form.evaluate((element) => [...element.querySelectorAll('.ant-form-item')]
    .filter((item) => item.offsetParent !== null && (item.classList.contains('ant-form-item-has-error') || item.querySelector('[aria-invalid="true"]')))
    .map((item) => {
      const label = item.querySelector('.ant-form-item-label label, .ant-checkbox-wrapper');
      return label ? label.textContent.replace(/\s+/g, ' ').trim() : '(no label)';
    }));
  await eventually(this, read, (labels) => labels.length === wanted, (labels) => ({
    message: `Expected the "${name}" form to have ${wanted || 'no'} invalid item${wanted === 1 ? '' : 's'}, but it has ${(labels || []).length}: ${listed(labels)}.`,
    hint: 'A form checks every item when it is sent; an item stays invalid until its value passes its rules.',
  }));
});

