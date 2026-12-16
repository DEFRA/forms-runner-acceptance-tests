import { CantAccessEmailPage } from '../page-objects/identity/cant-access-email-page.js'
import { CheckNewEmailPage } from '../page-objects/identity/check-new-email-page.js'
import { CheckYourPhonePage } from '../page-objects/identity/check-your-phone-page.js'
import { CodeExpiredPage } from '../page-objects/identity/code-expired-page.js'
import { EmailChangedPage } from '../page-objects/identity/email-changed-page.js'
import { NewEmailPage } from '../page-objects/identity/new-email-page.js'
import { RunnerPage } from '../page-objects/runner/runner-page.js'
import { startSignIn } from './citizen-sign-in.js'
import { OTP_PURPOSE, getTestOtp, wrongCode } from './identity.js'

/**
 * Wrong guesses that use up a security code. This is identity-api's
 * OTP_MAX_ATTEMPTS, which the test harness leaves at its default.
 */
const OTP_MAX_ATTEMPTS = 5

/**
 * The account recovery ("I can't access my email") journey in
 * forms-identity-ui. Each step expects the page the step before it left the
 * browser on, and returns the page it leaves the browser on once that page
 * is shown.
 */
export class RecoveryJourney {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language to go through the journey in.
   */
  constructor(page, language = 'en') {
    this.page = page
    this.language = language
  }

  /**
   * Start sign-in from the runner and follow "I can't access my email".
   * @returns {Promise<CantAccessEmailPage>} Recovery details page.
   */
  async start() {
    const emailPage = await startSignIn(this.page, this.language)
    await emailPage.cantAccessEmailLink.click()

    const cantAccessPage = new CantAccessEmailPage(this.page, this.language)
    await cantAccessPage.expectToBeShown()
    return cantAccessPage
  }

  /**
   * Enter the sign-in's email address and mobile number.
   * @param {TestAccount} account Sign-in to recover.
   * @param {Partial<TestAccount>} [entered] The values to type, where they
   * differ in case or format from those the sign-in was created with.
   * @returns {Promise<CheckYourPhonePage>} "Check your phone" page.
   */
  async enterDetails(account, entered = {}) {
    await new CantAccessEmailPage(this.page, this.language).enterDetails(
      entered.email ?? account.email,
      entered.phoneNumber ?? account.phoneNumber
    )

    const checkPhonePage = new CheckYourPhonePage(this.page, this.language)
    await checkPhonePage.expectToBeShown()
    return checkPhonePage
  }

  /**
   * Enter the code sent by text message.
   * @param {TestAccount} account Sign-in to recover.
   * @returns {Promise<NewEmailPage>} New email address page.
   */
  async enterPhoneCode(account) {
    await new CheckYourPhonePage(this.page, this.language).enterCode(
      await getTestOtp(account.email, OTP_PURPOSE.recoveryVerifyPhone)
    )

    const newEmailPage = new NewEmailPage(this.page, this.language)
    await newEmailPage.expectToBeShown()
    return newEmailPage
  }

  /**
   * Enter the new email address.
   * @param {string} newEmail New email address.
   * @returns {Promise<CheckNewEmailPage>} "Check your email" page.
   */
  async enterNewEmail(newEmail) {
    await new NewEmailPage(this.page, this.language).enterEmail(newEmail)

    const checkNewEmailPage = new CheckNewEmailPage(this.page, this.language)
    await checkNewEmailPage.expectToBeShown()
    return checkNewEmailPage
  }

  /**
   * Enter the code sent to the new email address.
   * @param {string} newEmail New email address.
   * @returns {Promise<EmailChangedPage>} "Email address changed" page.
   */
  async enterEmailCode(newEmail) {
    await new CheckNewEmailPage(this.page, this.language).enterCode(
      await getTestOtp(newEmail, OTP_PURPOSE.recoveryVerifyEmail)
    )

    const emailChangedPage = new EmailChangedPage(this.page, this.language)
    await emailChangedPage.expectToBeShown()
    return emailChangedPage
  }

  /**
   * Enter wrong codes on "Check your email" until the code is used up.
   * @param {string} newEmail New email address.
   * @returns {Promise<CodeExpiredPage>} Expired code page.
   */
  async useUpEmailCode(newEmail) {
    const checkNewEmailPage = new CheckNewEmailPage(this.page, this.language)
    const code = await getTestOtp(newEmail, OTP_PURPOSE.recoveryVerifyEmail)

    // Each wrong code has to be submitted after the page for the previous one
    // has loaded, so the attempts cannot run in parallel
    for (let attempt = 1; attempt < OTP_MAX_ATTEMPTS; attempt++) {
      await checkNewEmailPage.enterWrongCode(wrongCode(code)) // NOSONAR
    }

    // The last attempt uses up the code and leads to the expired code page
    await checkNewEmailPage.enterCode(wrongCode(code))

    const expiredPage = new CodeExpiredPage(
      this.page,
      'recover/check-new-email/expired',
      this.language
    )
    await expiredPage.expectToBeShown()
    return expiredPage
  }

  /**
   * Run the journey from the start to the "email address changed" page.
   * @param {TestAccount} account Sign-in to recover.
   * @param {string} newEmail New email address.
   * @returns {Promise<EmailChangedPage>} "Email address changed" page.
   */
  async changeEmail(account, newEmail) {
    await this.start()
    await this.enterDetails(account)
    await this.enterPhoneCode(account)
    await this.enterNewEmail(newEmail)
    return this.enterEmailCode(newEmail)
  }

  /**
   * Press the button on the "email address changed" page.
   * @returns {Promise<RunnerPage>} Runner page the user is returned to.
   */
  async returnToForm() {
    await new EmailChangedPage(
      this.page,
      this.language
    ).returnToFormButton.click()
    return new RunnerPage(this.page)
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from '../page-objects/identity/identity-text.js'
 * @import {TestAccount} from './identity.js'
 */
