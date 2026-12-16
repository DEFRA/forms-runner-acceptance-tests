import { test as base } from '@playwright/test'

import { RecoveryJourney } from '../../helpers/account-recovery.js'
import { createSignIn } from '../../helpers/citizen-sign-in.js'
import { clearCodeRequestLimits, newTestEmail } from '../../helpers/identity.js'

/**
 * @typedef {object} AccountRecoveryFixtures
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
  await clearCodeRequestLimits(account)
  return account
}

export const test = base.extend(
  /** @type {Fixtures<AccountRecoveryFixtures, object, PlaywrightTestArgs, PlaywrightWorkerArgs>} */ ({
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
