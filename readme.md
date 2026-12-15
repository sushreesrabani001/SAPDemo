# DemoQA Student Registration Form Automation
## Overview
Automated functional testing of the DemoQA Student Registration Form using Playwright and TypeScript.
## Tech Stack
- Playwright | TypeScript | Chromium | Git
## Project Structure
- `tests/Assessment.spec.ts` - Automated test cases
- `testdata/formData.ts` - Test data
- `playwright.config.ts` - Test configuration such as Retries, expect Timeout, baseurl, Browser etc.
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
- View report: `npx playwright show-report`
- To run the whole Suite: `test:Assesment`
- To run Specific Test: `test:singleTestRunner`
## Author
Sushree Sahoo