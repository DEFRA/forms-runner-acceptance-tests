import { test as base } from '@playwright/test'

import { RecoveryJourney } from '../../helpers/account-recovery.js'
import { createSignIn } from '../../helpers/citizen-sign-in.js'
import { newTestEmail } from '../../helpers/identity.js'

/**
 * @typedef {object} AccountRecoveryFixtures
 * @property {TestAccount} account A new sign-in, created in a browser of its
 * own, so the test's page starts signed out.
 * @property {string} newEmail A new test address to change the sign-in's email
 * address to.
 * @property {RecoveryJourney} recovery The recovery journey, in English, on
 * the test's page.
 */

export const test = base.extend(
  /** @type {Fixtures<AccountRecoveryFixtures, object, PlaywrightTestArgs, PlaywrightWorkerArgs>} */ ({
    account: async ({ browser }, use) => {
      const context = await browser.newContext()
      const account = await createSignIn(await context.newPage())
      await context.close()
      await use(account)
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
 * @import {Fixtures, PlaywrightTestArgs, PlaywrightWorkerArgs} from '@playwright/test'
 * @import {TestAccount} from '../../helpers/identity.js'
 */
