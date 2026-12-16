import { test, expect } from '@playwright/test';
import { PracticeFormPage } from '../page/assesmentPage';
import { formData } from '../testdata/formData';

const student = formData.students;

test.describe('DemoQA Student Registration Form', () => {
  let form: PracticeFormPage;

  test.beforeEach(async ({ page }) => {
    form = new PracticeFormPage(page);
    await form.open(); // URL comes from baseURL in playwright.config.ts
  });

  test('TC01 - Submit all details, verify summary and close popup', async ({ page }) => {
    await form.enterRequired(student.firstName, student.lastName, student.mobile, student.gender);
    await page.locator('#userEmail').fill(student.email);
    await form.selectDate(student.dob.day, student.dob.month, student.dob.year);
    for (const subject of student.subjects) await form.addSubject(subject);
    for (const hobby of student.hobbies) await form.selectHobby(hobby);

    // Upload a small PNG directly; no separate fixture file is required.
    // Upload picture from fixtures folder
    await page.locator('#uploadPicture').setInputFiles('fixtures/test.png');
    await page.locator('#currentAddress').fill(student.address);
    await form.selectState(student.state);
    await form.selectCity(student.city);
    await form.submit();

    await expect(form.confirmation).toBeVisible();
    await expect(page.getByText('Thanks for submitting the form')).toBeVisible();
    await form.checkResult('Student Name', `${student.firstName} ${student.lastName}`);
    await form.checkResult('Student Email', student.email);
    await form.checkResult('Gender', student.gender);
    await form.checkResult('Mobile', student.mobile);
    await form.checkResult('Date of Birth', `${student.dob.day} ${student.dob.month},${student.dob.year}`);
    await form.checkResult('Subjects', student.subjects.join(', '));
    await form.checkResult('Hobbies', student.hobbies.join(', '));
    await form.checkResult('Picture', student.picture);
    await form.checkResult('Address', student.address);
    await form.checkResult('State and City', `${student.state} ${student.city}`);

    // Saving evidence while the confirmation is visible with message
    await test.info().attach('Registration confirmation', {
      body: await page.screenshot({ fullPage: true }), contentType: 'image/png'
    });
    await page.locator('#closeLargeModal').click();
    await expect(form.confirmation).not.toBeVisible();
  });

  test('TC02 - Empty submission highlights required fields', async ({ page }) => {
    await form.submit();  
    await expect(form.confirmation).not.toBeVisible();
    for (const id of ['#firstName', '#lastName', '#userNumber']) {
      await expect(page.locator(id)).toHaveCSS('border-color', 'rgb(220, 53, 69)');
    }
    // Since Gender is a radio group hence validating separately.
    await expect(page.locator('input[name="gender"]:checked')).toHaveCount(0);
  });

  test('TC03 - Future date of birth must not be accepted', async ({ page }) => {
    
  // Take tomorrow's date
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 1);

  const day = futureDate.getDate();
  const month = futureDate.toLocaleString('en-US', { month: 'long' });
  const year = futureDate.getFullYear();

  // Fill mandatory details
  await form.enterRequired(student.firstName, student.lastName, student.mobile);

  // Select future date from calendar
  await form.selectDate(day, month, year);

  // Submit the form
  await form.submit();

  // Future DOB should not allow successful registration
  await expect(page.locator('#dateOfBirthInput')).toHaveCSS('border-color', 'rgb(220, 53, 69)');

  console.log('PASS: Future date of birth is not accepted');


});

  test('TC04 - Invalid email blocks submission', async ({ page }) => {
    const mail = page.locator('#userEmail');
    await form.enterRequired(student.firstName, student.lastName, student.mobile);
    await mail.fill(formData.invalidEmail);
    await form.submit();
    await expect(mail).toHaveCSS('border-color', 'rgb(220, 53, 69)');
  await mail.press('Control+A');
    await mail.press('Backspace');
    await expect(mail).toBeEmpty();
    await mail.fill(formData.mobile.valid);
    await form.submit();
    await expect(mail).toHaveCSS('border-color', 'rgb(220, 53, 69)');
    
    
  });

  test('TC05 - Mobile filters letters and validates 10-digit boundary', async ({ page }) => {
    const mobile = page.locator('#userNumber');
    await form.enterRequired(student.firstName, student.lastName, student.mobile);

    await mobile.fill(formData.mobile.letters);
    await form.submit();
    await expect(page.locator('#userNumber')).toHaveCSS('border-color', 'rgb(220, 53, 69)');
    await mobile.press('Control+A');
    await mobile.press('Backspace');
    await expect(mobile).toBeEmpty();
    await mobile.fill(formData.mobile.short);
    await expect(mobile).toHaveValue(formData.mobile.short);
    await form.submit();
    await expect(form.confirmation).not.toBeVisible();
    await mobile.fill(formData.mobile.long);
    await expect(mobile).toHaveValue(formData.mobile.long.slice(0, 10));
    await mobile.fill(formData.mobile.valid);
    await expect(mobile).toHaveValue(formData.mobile.valid);
    await form.submit();
    await expect(form.confirmation).toBeVisible();
  });

  test('TC06 - Only one gender can be selected', async ({ page }) => {
    await form.selectGender('Male');
    await expect(page.locator('#gender-radio-1')).toBeChecked();
    await form.selectGender('Female');
    await expect(page.locator('#gender-radio-2')).toBeChecked();
    await expect(page.locator('#gender-radio-1')).not.toBeChecked();
    await form.selectGender('Other');
    await expect(page.locator('#gender-radio-3')).toBeChecked();
    await expect(page.locator('input[name="gender"]:checked')).toHaveCount(1);
  });

  test('TC07 - Multiple hobbies can be selected', async ({ page }) => {
    await form.selectHobby('Sports');
    await form.selectHobby('Reading');
    await expect(page.locator('#hobbies-checkbox-1')).toBeChecked();
    await expect(page.locator('#hobbies-checkbox-2')).toBeChecked();
    await expect(page.locator('#hobbies-checkbox-3')).not.toBeChecked();
    await form.selectHobby('Sports');
    await expect(page.locator('#hobbies-checkbox-1')).not.toBeChecked();
    await expect(page.locator('#hobbies-checkbox-2')).toBeChecked();
  });

  test('TC08 - City depends on state and resets when state changes', async ({ page }) => {
    await expect(page.locator('#city input')).toBeDisabled();
    await form.selectState(student.state);
    await expect(page.locator('#city input')).toBeEnabled();
    await form.selectCity(student.city);
    await expect(page.locator('#city')).toContainText(student.city);
    await form.selectState(formData.alternateState);
     await page.locator('#city').click();
  // Verifying Delhi is not available in the new State's city list
  await expect(page.locator('#city .css-26l3qy-menu').getByText(student.city, { exact: true })).toHaveCount(0);
  console.log('PASS: City dropdown updated correctly after changing State');
  });


  test('TC09 - Verify invalid dates in DOB calendar', async ({ page }) => {

  await test.step('Open DOB calendar', async () => {
    await page.locator('#dateOfBirthInput').click();
  });
  ///Selecting February month and non-leap year 2025 to verify invalid dates
  await test.step('Select February month', async () => {
    await page.locator('.react-datepicker__month-select').selectOption({ label: 'February' });
  });

  await test.step('Select non-leap year 2025', async () => {
      await page.locator('.react-datepicker__year-select').selectOption('2025');
  });
// iterating through invalid dates 29, 30, and 31 for February and asserting they are not present in the calendar
  await test.step('Verify February 29, 30 and 31 are not available', async () => {
    for (const day of [29, 30, 31]) {
    await expect(page.locator(`.react-datepicker__day--0${day}:not(.react-datepicker__day--outside-month)`)).toHaveCount(0);}});

    /// selecting April month to verify invalid date 31
  await test.step('Select April month', async () => {
    await page.locator('.react-datepicker__month-select')
      .selectOption({ label: 'April' });
  });

  await test.step('Verify April 31 is not available', async () => {
    await expect(page.locator('.react-datepicker__day--031:not(.react-datepicker__day--outside-month)')).toHaveCount(0);});
  console.log('PASS: Invalid date validation completed successfully');
});
});