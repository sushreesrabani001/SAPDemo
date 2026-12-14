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

  test.afterEach(async ({ page }, testInfo) => {
    // Playwright assertions decide the result. Do not mark a failed assertion as passed.
    const passed = testInfo.status === testInfo.expectedStatus;
    console.log(`${passed ? 'PASS' : 'FAIL'}: ${testInfo.title}`);
    try {
      const image = await page.screenshot({ fullPage: true, timeout: 5000 });
      await testInfo.attach('Final page screenshot', { body: image, contentType: 'image/png' });
    } catch (error) {
      console.log('Screenshot unavailable:', String(error));
    }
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

    // Save evidence while the confirmation is visible, before closing it.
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
    // Gender is a radio group; validate its invalid state separately.
    await expect(page.locator('input[name="gender"]:checked')).toHaveCount(0);
  });

  test('TC03 - Future date of birth must not be accepted', async ({ page }) => {
    // This is a proposed business rule, not a guaranteed DemoQA restriction.
    // If the demo accepts future DOB, this test correctly reports a defect/failure.
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = tomorrow.getDate();
    const month = tomorrow.toLocaleString('en-US', { month: 'long' });
    const year = tomorrow.getFullYear();

    await form.enterRequired(student.firstName, student.lastName, student.mobile);
    await page.locator('#dateOfBirthInput').click();
    const yearSelect = page.locator('.react-datepicker__year-select');
    const yearAvailable = await yearSelect.locator(`option[value="${year}"]`).count() > 0;
    if (!yearAvailable) {
      // The date picker does not offer the future year.
      await expect(yearSelect.locator(`option[value="${year}"]`)).toHaveCount(0);
      return;
    }
    await page.locator('.react-datepicker__month-select').selectOption({ label: month });
    await yearSelect.selectOption(String(year));
    const futureDay = page.locator(`.react-datepicker__day--0${String(day).padStart(2, '0')}:not(.react-datepicker__day--outside-month)`);
    if (await futureDay.isDisabled()) {
      await expect(futureDay).toBeDisabled();
      return;
    }
    await futureDay.click();
    // A selectable future DOB must still be rejected at submission.
    await form.submit();
    await expect(form.confirmation, 'Future DOB should not be accepted').not.toBeVisible();
  });

  test('TC04 - Invalid email blocks submission', async ({ page }) => {
    await form.enterRequired(student.firstName, student.lastName, student.mobile);
    await page.locator('#userEmail').fill(formData.invalidEmail);
    await form.submit();
    await expect(form.confirmation).not.toBeVisible();
    await expect(page.locator('#userEmail')).toHaveCSS('border-color', 'rgb(220, 53, 69)');
  });

  test('TC05 - Mobile filters letters and validates 10-digit boundary', async ({ page }) => {
    const mobile = page.locator('#userNumber');
    await form.enterRequired(student.firstName, student.lastName, student.mobile);

    await mobile.fill(formData.mobile.letters);
    await expect(mobile).toHaveValue('');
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
    await expect(page.locator('#city')).not.toContainText(student.city);
  });
});
