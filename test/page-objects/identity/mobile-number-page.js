import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/**
 * Asks a new user for their mobile number. It is only shown when the email
 * address does not belong to a sign-in yet, as the last step of creating one.
 */
export class MobileNumberPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].mobileNumber
    super(page, language, 'phone', text.heading)
    this.phoneInput = page.getByRole('textbox', { name: text.phoneLabel })
  }

  /**
   * Enter a mobile number and continue.
   * @param {string} phoneNumber Mobile number.
   * @returns {Promise<void>}
   */
  async enterPhoneNumber(phoneNumber) {
    await this.phoneInput.fill(phoneNumber)
    await this.continueButton.click()
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
