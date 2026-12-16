import { AccountCodePage } from '../page-objects/identity/account/account-code-page.js'
import { AccountGetCodePage } from '../page-objects/identity/account/account-get-code-page.js'
import { AccountNewDetailPage } from '../page-objects/identity/account/account-new-detail-page.js'
import { AccountPage } from '../page-objects/identity/account/account-page.js'
import { SignInDeletedPage } from '../page-objects/identity/account/sign-in-deleted-page.js'
import { IDENTITY_TEXT } from '../page-objects/identity/identity-text.js'
import { RunnerPage } from '../page-objects/runner/runner-page.js'
import { OTP_PURPOSE, getTestOtp } from './identity.js'

const text = IDENTITY_TEXT.en.account

/**
 * The journeys of the "Security settings" page of forms-identity-ui, in
 * English. Each journey expects the page the step before it left the browser
 * on, and returns the page it leaves the browser on once that page is shown.
 */
export class AccountJourney {
  /**
   * @param {Page} page Playwright page.
   */
  constructor(page) {
    this.page = page
  }

  /**
   * Open the account page from a runner page the user is signed in on: the
   * email address in the header leads to the form's homepage, which links to
   * the account page.
   * @param {string} email The user's email address.
   * @returns {Promise<AccountPage>} Account page.
   */
  async open(email) {
    await new RunnerPage(this.page).header
      .getByRole('link', { name: email })
      .click()
    await this.page.getByRole('link', { name: 'Security', exact: true }).click()

    const accountPage = new AccountPage(this.page)
    await accountPage.expectToBeShown()
    return accountPage
  }

  /**
   * Change the email address, from the account page back to it.
   * @param {TestAccount} account Sign-in to change.
   * @param {string} newEmail New email address.
   * @returns {Promise<AccountPage>} Account page.
   */
  async changeEmail(account, newEmail) {
    await new AccountPage(this.page).changeEmailLink.click()
    await this.#getCode('/account/change-email', text.getCodeButton)

    await this.#enterCode(
      new AccountCodePage(
        this.page,
        '/account/change-email/phone-sent-code',
        text.checkPhoneHeading
      ),
      await getTestOtp(account.email, OTP_PURPOSE.changeEmailVerifyPhone)
    )

    await this.#enterNewDetail(
      new AccountNewDetailPage(
        this.page,
        '/account/change-email/enter-email',
        text.newEmailHeading,
        IDENTITY_TEXT.en.continueButton
      ),
      newEmail
    )

    await this.#enterCode(
      new AccountCodePage(
        this.page,
        '/account/change-email/email-code',
        text.checkEmailHeading,
        text.confirmAndChangeButton
      ),
      await getTestOtp(newEmail, OTP_PURPOSE.changeEmailVerifyEmail)
    )

    return this.#expectBackOnAccountPage(text.emailChangedBanner)
  }

  /**
   * Change the mobile number, from the account page back to it.
   * @param {TestAccount} account Sign-in to change.
   * @param {string} newPhoneNumber New mobile number.
   * @returns {Promise<AccountPage>} Account page.
   */
  async changePhone(account, newPhoneNumber) {
    await new AccountPage(this.page).changePhoneLink.click()
    await this.#getCode('/account/change-phone', text.getCodeButton)

    await this.#enterCode(
      new AccountCodePage(
        this.page,
        '/account/change-phone/email-code',
        text.checkEmailHeading
      ),
      await getTestOtp(account.email, OTP_PURPOSE.changePhoneVerifyEmail)
    )

    await this.#enterNewDetail(
      new AccountNewDetailPage(
        this.page,
        '/account/change-phone/enter-phone',
        text.newPhoneHeading,
        text.changeButton
      ),
      newPhoneNumber
    )

    return this.#expectBackOnAccountPage(text.phoneChangedBanner)
  }

  /**
   * Delete the sign-in, from the account page.
   * @param {TestAccount} account Sign-in to delete.
   * @returns {Promise<SignInDeletedPage>} Page saying the sign-in is deleted.
   */
  async deleteSignIn(account) {
    await new AccountPage(this.page).deleteLink.click()
    await this.#getCode(
      '/account/delete-account',
      IDENTITY_TEXT.en.continueButton
    )

    await this.#enterCode(
      new AccountCodePage(
        this.page,
        '/account/delete-account/email-code',
        text.checkEmailHeading,
        text.deleteSignInButton
      ),
      await getTestOtp(account.email, OTP_PURPOSE.deleteAccountVerifyEmail)
    )

    const deletedPage = new SignInDeletedPage(this.page)
    await deletedPage.expectToBeShown()
    return deletedPage
  }

  /**
   * Press the button that sends a security code.
   * @param {string} path Path of the page with the button.
   * @param {string} buttonText Text of the button.
   * @returns {Promise<void>}
   */
  async #getCode(path, buttonText) {
    const getCodePage = new AccountGetCodePage(this.page, path, buttonText)
    await getCodePage.expectToBeShown()
    await getCodePage.getCodeButton.click()
  }

  /**
   * Wait for a page that asks for a code, and enter the code.
   * @param {AccountCodePage} codePage Page that asks for the code.
   * @param {string} code Security code.
   * @returns {Promise<void>}
   */
  async #enterCode(codePage, code) {
    await codePage.expectToBeShown()
    await codePage.enterCode(code)
  }

  /**
   * Wait for a page that asks for a new detail, and enter it.
   * @param {AccountNewDetailPage} newDetailPage Page that asks for the detail.
   * @param {string} value New email address or mobile number.
   * @returns {Promise<void>}
   */
  async #enterNewDetail(newDetailPage, value) {
    await newDetailPage.expectToBeShown()
    await newDetailPage.enter(value)
  }

  /**
   * Check the account page is shown again with a success banner.
   * @param {string} banner Banner message.
   * @returns {Promise<AccountPage>} Account page.
   */
  async #expectBackOnAccountPage(banner) {
    const accountPage = new AccountPage(this.page)
    await accountPage.expectToBeShown()
    await accountPage.expectSuccessBanner(banner)
    return accountPage
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {TestAccount} from './identity.js'
 */
