# Test Runner Flow

This project uses Playwright Test (`@playwright/test`) with tests located under `test/`.

The suite is currently built around three main test styles:

- **Static fixture traversal**: walk through a checked-in form definition JSON end-to-end.
- **Managed-form traversal**: load form definitions from Forms Manager using environment-configured form IDs.
- **Mapping/contract tests**: validate that JSON → runtime mapping produces correct controller/condition instances.

## Playwright configuration

- File: `playwright.config.js`
- Key settings:
  - `testDir: './test'`
  - `fullyParallel: true` — tests run in parallel by default
  - `reporter: 'html'` — HTML report generation
  - `use.baseURL`: derived from `config.FORMS_RUNNER_URL` in `test/config.js`
  - `use.trace: 'retain-on-failure'` — traces collected only on test failure
  - `use.video: 'retain-on-failure'` — videos collected only on test failure
  - Top-level `retries`: `1` in CI, `0` locally
  - Both projects currently override retries to `1`
  - Projects: `account-recovery` for the account recovery tests, with at most 3 workers, and `chromium` for all the others (both Desktop Chrome device profile, 1920x1080)

## `form.spec.js`: traversal-style test

- Current checked-in fixture: `test/data/map.json` (loaded via `fs/promises` + `JSON.parse`).
- The file contains commented alternatives for swapping to other local fixtures during development.
- Strategy:
  - Compute the form slug from `form.name` (lowercase, spaces to hyphens, remove parentheses).
  - Start at `pages[0].path`.
  - Maintain a `navigationStack` of URLs to visit and a `visitedPaths` set to avoid infinite loops.
  - On each page:
    - Locate the page definition using `findPageByPath(path)`.
    - Handle special controllers:
      - Terminal page controllers end the traversal.
      - Summary controllers are verified and submitted.
    - Otherwise:
      - Initialize component controllers for components on the page.
      - Fill data using a `componentData` map keyed by component type.
      - Navigate forward and push new URLs onto the stack.

Test location: `test/tests/form.spec.js`

Repeat page handling:

- The test includes helpers to recognize repeat page instances (UUID suffix) and repeat summary pages (`/summary`).
- Repeat pages can create multiple instances, so the visited-path tracking treats UUID paths specially.

## `live-form-manager.spec.js`: managed-form traversal

- Loads form definitions from Forms Manager rather than from a checked-in local JSON fixture.
- Uses environment variables from `test/config.js`:
  - `FORMS_MANAGER_URL`
  - `LIVE_FORM_DEFINITION_IDS`
  - `DRAFT_FORM_DEFINITION_IDS`
  - `TEST_FORM_DEFINITION_IDS`
- Builds journeys dynamically for configured live, draft, and fully-submitted test forms.
- `npm test` runs this suite and the account recovery suite.

Test location: `test/tests/live-form-manager.spec.js`

## `account-recovery/`: account recovery journey

- Tests the "I can't access my email" journey of forms-identity-ui, starting from and returning to Forms Runner.
- `account-recovery.spec.js` covers the journeys that succeed.
- `account-recovery-errors.spec.js` covers the error messages, details that match no sign-in, and wrong or used-up security codes.
- `account-recovery-limits.spec.js` covers the limits on security code requests, and sign-ins that expire.
- `identity-regression.spec.js` covers sign-in, sign-out and the account page, which account recovery also changed.
- `identity-audit.spec.js` covers the audit records. A record can take up to a minute to arrive.
- The tests sign in from, and return to, the live version of the first form in `TEST_FORM_DEFINITION_IDS`. They do not fill it in or submit it, so any live form can be used. Where none is set, they use the draft preview of the form with the slug `components`, which the test harness adds.
- Each test creates its own sign-in with a test email address and a test mobile number. `forms-identity-api` sends no messages to these. The tests read the security codes from its API instead.
- Uses environment variables from `test/config.js`:
  - `FORMS_RUNNER_URL`
  - `FORMS_MANAGER_URL` and `TEST_FORM_DEFINITION_IDS` (optional): the form to sign in from
  - `FORMS_IDENTITY_API_URL`
  - `OTP_TEST_READ_SECRET`: forms-identity-api's secret for reading test security codes. Where it is not set, every account recovery test is skipped, because each one signs in or reads a security code.
  - `TEST_MONGO_URI` (optional)
- When `TEST_MONGO_URI` is set, the tests connect to the test harness's MongoDB to read audit records, end a sign-in early and clear the limits on security code requests.
- In CDP the tests cannot connect to a service's MongoDB, so `TEST_MONGO_URI` is not set there. The tests do not use `MONGO_URI`, because CDP sets it in every container, the tests' included, to a MongoDB they cannot reach. Without `TEST_MONGO_URI`:
  - These tests are skipped, because they cannot work without MongoDB:
    - `identity-audit.spec.js`: all the tests. forms-audit-api has no API that returns identity audit records.
    - `account-recovery-limits.spec.js`: "Account recovery code limits for a mobile number", because the count of codes for the mobile number has to start at zero and a lockout has to be removed afterwards.
    - `account-recovery-limits.spec.js`: "Account recovery after the sign-in expires", because the sign-in is ended early by deleting it.
  - The other tests run, without clearing the limits on security code requests first. There are only 1000 test mobile numbers, so a test can be given a number an earlier test used. Each of these tests asks for at most two codes for a mobile number, below the limit of five, so this is very unlikely to lock one out.
- The page objects are in `test/page-objects/`, and the journey helpers are in `test/helpers/`.
- Needs the test harness from `forms-development-tools` to be running.

Test location: `test/tests/account-recovery/`

## `conditions.spec.js`: mapping/contract tests

- Fixture: `test/data/report-death.json`.
- Test location: `test/tests/conditions.spec.js`

Checks performed:

1. Condition mapping correctness

   - Loads all conditions via `createConditionsForForm(form)`.
   - For each condition:
     - Ensures every JSON condition item maps to a runtime item.

- Ensures `triggerValue` is present, with explicit type checks for list-based strings and numeric conditions.

2. Condition attachment correctness
   - Initializes each component via `ComponentsInitializer.initializeComponent(...)`.
   - Verifies that components have condition items attached when referenced by the form’s conditions.

## Package scripts

- `npm test` runs the repo's default scripted Playwright suite (`live-form-manager.spec.js` and `account-recovery/`).
- `npm run test:account-recovery` runs only the account recovery tests.
- `npx playwright test` runs the full suite under `test/`.
- `npm run report` opens the generated HTML report.

## Debugging test runs

Useful Playwright commands:

- List tests without running:
  - `npx playwright test --list`
- Run by title/grep:
  - `npx playwright test -g "some title"`
- Run headed:
  - `npx playwright test --headed`
- Debug:
  - `npx playwright test --debug`
- View report:
  - `npx playwright show-report`

## Test outputs

- HTML report output: `playwright-report/`
- Runtime artifacts (screenshots, traces, etc.): `test-results/`

Both of these are generated outputs and are typically not treated as source.
