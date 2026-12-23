import { expect, test } from './fixtures.js'
import { CheckYourEmailPage } from '../../page-objects/identity/check-your-email-page.js'
import { LockedOutPage } from '../../page-objects/identity/locked-out-page.js'
import { SignInEmailPage } from '../../page-objects/identity/sign-in-email-page.js'
import { TimedOutPage } from '../../page-objects/identity/timed-out-page.js'
import { RunnerPage } from '../../page-objects/runner/runner-page.js'
import { RecoveryJourney } from '../../helpers/account-recovery.js'
import {
  enterEmailAndCode,
  expireSignIn,
  getSignInFormPath,
  signInUid,
  startSignIn
} from '../../helpers/citizen-sign-in.js'
import { clearCodeRequestLimits } from '../../helpers/identity.js'
import { NEEDS_MONGO, hasMongo } from '../../helpers/mongo.js'

/**
 * How many codes identity-api sends to one mobile number or email address
 * before it locks it out, and for how long, as the locked out page words it.
 * These are identity-api's OTP_LOCKOUT_MAX_REQUESTS and
 * OTP_LOCKOUT_DURATION_SECONDS, which the test harness leaves at their
 * defaults.
 */
const MAX_CODE_REQUESTS = 5
const LOCKOUT_DURATION = '2 hours'

// Sonar rule S2699 does not see checks made inside page object and journey
// methods, such as expectErrors(), so it reports the tests below that check
// only that way as having no assertions. Those tests are marked NOSONAR.

// Each test creates a sign-in and goes through most of the recovery journey,
// asking for several codes on the way
test.describe.configure({ timeout: 60000 })

test.describe('Account recovery code limits for a new email address', () => {
  test('asking for too many email codes for one new address shows the locked out page', /* NOSONAR */ async ({
    account,
    newEmail,
    recovery
  }) => {
    // Only the new address, which no other test uses, reaches the limit, so
    // without MongoDB there is no need to clear it afterwards
    try {
      await recovery.start()
      await recovery.enterDetails(account)
      await recovery.enterPhoneCode(account)
      // Entering the new address sends the first code
      await recovery.enterNewEmail(newEmail)
      for (let request = 2; request <= MAX_CODE_REQUESTS; request++) {
        await recovery.resendEmailCode() // NOSONAR
      }

      await recovery.requestNewEmailCode()

      const lockedOutPage = new LockedOutPage(
        recovery.page,
        'recover/check-new-email/resend'
      )
      await lockedOutPage.expectToBeShown()
      await lockedOutPage.expectTimeLeft(LOCKOUT_DURATION)

      // The last code sent still works
      await recovery.open('recover/check-new-email')
      await recovery.enterEmailCode(newEmail)
    } finally {
      if (hasMongo) {
        await clearCodeRequestLimits(account, newEmail)
      }
    }
  })
})

test.describe('Account recovery code limits for a mobile number', () => {
  // These tests ask for as many codes as the limit allows for the sign-in's
  // mobile number, so its count has to start at zero. Only MongoDB can reset
  // it, and remove a lockout afterwards, so that a later test given the same
  // random number is not locked out.
  test.skip(!hasMongo, NEEDS_MONGO)

  test('asking for too many text message codes for one mobile number shows the locked out page', /* NOSONAR */ async ({
    account,
    newEmail,
    recovery
  }) => {
    try {
      await recovery.start()
      // Entering the details sends the first code
      await recovery.enterDetails(account)
      for (let request = 2; request <= MAX_CODE_REQUESTS; request++) {
        await recovery.resendPhoneCode() // NOSONAR
      }

      await recovery.requestNewPhoneCode()

      const lockedOutPage = new LockedOutPage(
        recovery.page,
        'recover/get-security-code'
      )
      await lockedOutPage.expectToBeShown()
      await lockedOutPage.expectTimeLeft(LOCKOUT_DURATION)

      // The last code sent still works
      await recovery.open('recover/check-phone')
      await recovery.enterPhoneCode(account)
      await recovery.enterNewEmail(newEmail)
      await recovery.enterEmailCode(newEmail)
    } finally {
      await clearCodeRequestLimits(account, newEmail)
    }
  })

  test('a successful recovery clears the limits for the mobile number and the new address', /* NOSONAR */ async ({
    account,
    newEmail,
    recovery,
    browser
  }) => {
    try {
      // Ask for as many codes as the limit allows to each of them
      await recovery.start()
      await recovery.enterDetails(account)
      for (let request = 2; request <= MAX_CODE_REQUESTS; request++) {
        await recovery.resendPhoneCode() // NOSONAR
      }
      await recovery.enterPhoneCode(account)
      await recovery.enterNewEmail(newEmail)
      for (let request = 2; request <= MAX_CODE_REQUESTS; request++) {
        await recovery.resendEmailCode() // NOSONAR
      }
      await recovery.enterEmailCode(newEmail)

      // Had the limits not been cleared, each of these would show the locked
      // out page
      const context = await browser.newContext()
      const page = await context.newPage()

      const secondRecovery = new RecoveryJourney(page)
      await secondRecovery.start()
      await secondRecovery.enterDetails({
        email: newEmail,
        phoneNumber: account.phoneNumber
      })

      const emailPage = await startSignIn(page)
      await emailPage.enterEmail(newEmail)
      await new CheckYourEmailPage(page).expectToBeShown()

      await context.close()
    } finally {
      await clearCodeRequestLimits(account, newEmail)
    }
  })
})

test.describe('Account recovery after the sign-in expires', () => {
  // A sign-in lasts an hour. These tests end it early instead of waiting, by
  // deleting it from MongoDB.
  test.skip(!hasMongo, NEEDS_MONGO)

  test('continuing after the sign-in expires starts a new sign-in that returns to the same form', async ({
    account,
    recovery,
    page
  }) => {
    const cantAccessPage = await recovery.start()
    const uid = signInUid(page)
    await expireSignIn(uid)

    await cantAccessPage.enterDetails(account.email, account.phoneNumber)

    // The browser is sent back to forms-runner, which starts a new sign-in
    const emailPage = new SignInEmailPage(page)
    await emailPage.expectToBeShown()
    expect(signInUid(page)).not.toBe(uid)

    await enterEmailAndCode(emailPage, account.email)
    const runnerPage = new RunnerPage(page)
    await runnerPage.expectOnForm(await getSignInFormPath())
    await runnerPage.expectSignedInAs(account.email)
  })

  test('opening an expired sign-in in a browser that did not start it shows the timed out page', /* NOSONAR */ async ({
    recovery,
    page,
    browser
  }) => {
    await recovery.start()
    await expireSignIn(signInUid(page))

    const otherContext = await browser.newContext()
    const otherPage = await otherContext.newPage()
    await otherPage.goto(page.url())

    await new TimedOutPage(otherPage, 'recover/cant-access').expectToBeShown()
    await otherContext.close()
  })
})
