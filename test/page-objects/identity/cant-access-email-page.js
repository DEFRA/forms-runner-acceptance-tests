import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/**
 * The first page of account recovery: asks for the email address and mobile
 * number of the sign-in to recover.
 */
export class CantAccessEmailPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].cantAccessEmail
    super(page, language, 'recover/cant-access', text.heading)
    this.emailInput = page.getByRole('textbox', {
      name: text.emailLabel,
      exact: true
    })
    this.phoneInput = page.getByRole('textbox', {
      name: text.phoneLabel,
      exact: true
    })
  }

  /**
   * Enter the details of a sign-in and continue.
   * @param {string} email Email address.
   * @param {string} phoneNumber Mobile number.
   * @returns {Promise<void>}
   */
  async enterDetails(email, phoneNumber) {
    await this.emailInput.fill(email)
    await this.phoneInput.fill(phoneNumber)
    await this.continueButton.click()
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
