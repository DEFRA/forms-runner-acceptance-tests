import { config } from '../config.js'
import { CheckYourEmailPage } from '../page-objects/identity/check-your-email-page.js'
import { MobileNumberPage } from '../page-objects/identity/mobile-number-page.js'
import { SignInEmailPage } from '../page-objects/identity/sign-in-email-page.js'
import { RunnerPage } from '../page-objects/runner/runner-page.js'
import {
  OTP_PURPOSE,
  getTestOtp,
  newTestEmail,
  newTestPhoneNumber
} from './identity.js'

/**
 * Sign-in to forms-runner. The runner sends the user to forms-identity-ui to
 * sign in, then back to the page they asked for.
 */

/**
 * The draft preview of the "components" form, which the test harness seeds
 * (see test-harness/run-harness.sh in forms-development-tools)
 */
export const SIGN_IN_FORM_PATH = '/form/preview/draft/components'

/**
 * Start sign-in from the runner and wait for the sign-in email page. The user
 * is returned to the form at SIGN_IN_FORM_PATH afterwards.
 * @param {Page} page Playwright page.
 * @param {Language} [language] Language to sign in in.
 * @returns {Promise<SignInEmailPage>} Sign-in email page.
 */
export async function startSignIn(page, language = 'en') {
  const returnUrl = encodeURIComponent(`${SIGN_IN_FORM_PATH}/summary`)
  await page.goto(
    `${config.FORMS_RUNNER_URL}/auth/sign-in?returnUrl=${returnUrl}`
  )

  const englishPage = new SignInEmailPage(page)
  await englishPage.expectToBeShown()
  if (language === 'en') {
    return englishPage
  }

  await englishPage.switchLanguageLink.click()
  const emailPage = new SignInEmailPage(page, language)
  await emailPage.expectToBeShown()
  return emailPage
}

/**
 * Enter the email address on the sign-in email page and then its security
 * code. Afterwards the runner is shown if the address belongs to a sign-in,
 * or the mobile number page if it does not.
 * @param {SignInEmailPage} emailPage Sign-in email page, already shown.
 * @param {string} email Email address.
 * @returns {Promise<void>}
 */
export async function enterEmailAndCode(emailPage, email) {
  await emailPage.enterEmail(email)

  const codePage = new CheckYourEmailPage(emailPage.page, emailPage.language)
  await codePage.expectToBeShown()
  await codePage.enterCode(
    await getTestOtp(email, OTP_PURPOSE.signInVerifyEmail)
  )
}

/**
 * Sign in to the runner as an existing sign-in.
 * @param {Page} page Playwright page.
 * @param {string} email The sign-in's email address.
 * @returns {Promise<void>}
 */
export async function signIn(page, email) {
  await enterEmailAndCode(await startSignIn(page), email)

  const runnerPage = new RunnerPage(page)
  await runnerPage.expectOnForm(SIGN_IN_FORM_PATH)
  await runnerPage.expectSignedInAs(email)
}

/**
 * Create a sign-in with a new test address and test mobile number. The page
 * is left signed in to the runner.
 * @param {Page} page Playwright page.
 * @returns {Promise<TestAccount>} Details of the new sign-in.
 */
export async function createSignIn(page) {
  const account = {
    email: newTestEmail('recovery'),
    phoneNumber: newTestPhoneNumber()
  }

  await enterEmailAndCode(await startSignIn(page), account.email)

  const mobileNumberPage = new MobileNumberPage(page)
  await mobileNumberPage.expectToBeShown()
  await mobileNumberPage.enterPhoneNumber(account.phoneNumber)

  const runnerPage = new RunnerPage(page)
  await runnerPage.expectOnForm(SIGN_IN_FORM_PATH)
  await runnerPage.expectSignedInAs(account.email)
  return account
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from '../page-objects/identity/identity-text.js'
 * @import {TestAccount} from './identity.js'
 */
