# DemoQA Student Registration Form Automation
## Overview
Automated functional testing of the DemoQA Student Registration Form using Playwright and TypeScript.
## Tech Stack
- Playwright | TypeScript | Chromium | Git
## Project Structure
- `tests/Assessment.spec.ts` - Automated test cases
- `testdata/formData.ts` - Test data
- `playwright.config.ts` - Test configuration
- `page/assesmentPage.ts` - Page Object Model
## Test Coverage
- Positive and negative form submission
- Mandatory field and email validation
- Mobile number boundary testing
- Gender, hobbies, and dropdown validation
- Confirmation popup verification
## Setup and Execution
- Install dependencies: `npm install`
- Install browsers: `npx playwright install`
- Run tests: `npx playwright test tests/Assessment.spec.ts --headed`
- View report: `npx playwright show-report`
## Author
Sushree Sahoo