import { expect, type Page } from '@playwright/test';

export class PracticeFormPage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto('/automation-practice-form');
    await expect(this.page.getByText('Student Registration Form')).toBeVisible();
  }

  async enterRequired(first: string, last: string, mobile: string, gender = 'Female') {
    await this.page.locator('#firstName').fill(first);
    await this.page.locator('#lastName').fill(last);
    await this.selectGender(gender);
    await this.page.locator('#userNumber').fill(mobile);
  }

  async selectGender(gender: string) {
    const ids: Record<string, number> = { Male: 1, Female: 2, Other: 3 };
    await this.page.locator(`label[for="gender-radio-${ids[gender]}"]`).click();
  }

  async selectDate(day: number, month: string, year: number) {
    await this.page.locator('#dateOfBirthInput').click();
    await this.page.locator('.react-datepicker__month-select').selectOption({ label: month });
    await this.page.locator('.react-datepicker__year-select').selectOption(String(year));
    await this.page.locator(`.react-datepicker__day--0${String(day).padStart(2, '0')}:not(.react-datepicker__day--outside-month)`).click();
  }

  async addSubject(subject: string) {
    await this.page.locator('#subjectsInput').fill(subject);
    await this.page.locator('.subjects-auto-complete__option').filter({ hasText: subject }).click();
  }

  async selectHobby(hobby: string) {
    const ids: Record<string, number> = { Sports: 1, Reading: 2, Music: 3 };
    await this.page.locator(`label[for="hobbies-checkbox-${ids[hobby]}"]`).click();
  }

  async selectState(state: string) {
    await this.page.locator('#state').click();
    await this.page.getByText(state, { exact: true }).last().click();
  }

  async selectCity(city: string) {
    await this.page.locator('#city').click();
    await this.page.getByText(city, { exact: true }).last().click();
  }

  async submit() {
    await this.page.locator('#submit').click();
  }

  async checkResult(label: string, expected: string) {
    const row = this.page.locator('.table-responsive tbody tr').filter({
      has: this.page.locator('td').first().getByText(label, { exact: true })
    });
    await expect(row.locator('td').nth(1)).toHaveText(expected);
  }

  get confirmation() { return this.page.getByText('Thanks for submitting the form'); }
}
