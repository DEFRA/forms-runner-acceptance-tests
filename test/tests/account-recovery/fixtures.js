import { test as base } from '@playwright/test'

import { config } from '../../config.js'
import { RecoveryJourney } from '../../helpers/account-recovery.js'
import { createSignIn } from '../../helpers/citizen-sign-in.js'
import { clearCodeRequestLimits, newTestEmail } from '../../helpers/identity.js'
import { hasMongo } from '../../helpers/mongo.js'

/** Why every account recovery test is skipped without OTP_TEST_READ_SECRET */
const NEEDS_OTP_TEST_READ_SECRET =
  'Needs OTP_TEST_READ_SECRET, to read security codes from forms-identity-api. Set it to the value forms-identity-api has in this environment to run it.'

/**
 * @typedef {object} AccountRecoveryFixtures
 * @property {void} requireOtpTestReadSecret Skips the test when
 * OTP_TEST_READ_SECRET is not set. Set up for every test, before the other
 * fixtures.
 * @property {TestAccount} account A new sign-in, created in a browser of its
 * own, so the test's page starts signed out.
 * @property {TestAccount} otherAccount A second new sign-in, made the same way
 * as account.
 * @property {string} newEmail A new test address to change the sign-in's email
 * address to.
 * @property {RecoveryJourney} recovery The recovery journey, in English, on
 * the test's page.
 */

/**
 * Create a sign-in in a browser of its own.
 * @param {Browser} browser Playwright browser.
 * @returns {Promise<TestAccount>} Details of the new sign-in.
 */
async function createSignInInNewBrowser(browser) {
  const context = await browser.newContext()
  const account = await createSignIn(await context.newPage())
  await context.close()
  // There are only 1000 test mobile numbers, so an earlier test may have
  // asked for codes for this one. Start its count of code requests at zero.
  // Without MongoDB the count cannot be reset. A test that runs without it
  // asks for at most two codes for a mobile number, well within the limit,
  // and the tests that reach the limit run only with MongoDB, so a number
  // shared with an earlier test is very unlikely to be locked out.
  if (hasMongo) {
    await clearCodeRequestLimits(account)
  }
  return account
}

export const test = base.extend(
  /** @type {Fixtures<AccountRecoveryFixtures, object, PlaywrightTestArgs, PlaywrightWorkerArgs>} */ ({
    // Each test signs in, or reads a security code, or is part of a journey
    // that the other tests complete by doing so. Without the secret those
    // steps fail, so where forms-identity-api has no secret set up none of the
    // tests runs. Playwright sets up automatic fixtures before the others, so
    // a skipped test creates no sign-in.
    requireOtpTestReadSecret: [
      // Playwright requires the first argument to be a destructured object
      // eslint-disable-next-line no-empty-pattern
      async ({}, use, testInfo) => {
        testInfo.skip(!config.OTP_TEST_READ_SECRET, NEEDS_OTP_TEST_READ_SECRET)
        await use()
      },
      { auto: true }
    ],
    account: async ({ browser }, use) => {
      await use(await createSignInInNewBrowser(browser))
    },
    otherAccount: async ({ browser }, use) => {
      await use(await createSignInInNewBrowser(browser))
    },
    // Playwright requires the first argument to be a destructured object
    // eslint-disable-next-line no-empty-pattern
    newEmail: async ({}, use) => {
      await use(newTestEmail('recovered'))
    },
    recovery: async ({ page }, use) => {
      await use(new RecoveryJourney(page))
    }
  })
)

export { expect } from '@playwright/test'

/**
 * @import {Browser, Fixtures, PlaywrightTestArgs, PlaywrightWorkerArgs} from '@playwright/test'
 * @import {TestAccount} from '../../helpers/identity.js'
 */
