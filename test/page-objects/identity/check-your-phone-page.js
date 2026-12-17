import { expect } from '@playwright/test'

import { IDENTITY_TEXT } from './identity-text.js'
import { SecurityCodePage } from './security-code-page.js'

/** Asks for the recovery code sent by text message */
export class CheckYourPhonePage extends SecurityCodePage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].checkYourPhone
    super(page, language, 'recover/check-phone', text.heading)
    this.sendCodeAgainLink = page.getByRole('link', {
      name: text.sendCodeAgainLink
    })
  }

  /**
   * Check the page names the last 4 digits of the number the code went to.
   * @param {string} phoneNumber Mobile number the code was sent to.
   * @returns {Promise<void>}
   */
  async expectPhoneEnding(phoneNumber) {
    const lastFourDigits = phoneNumber.replace(/\D/g, '').slice(-4)
    await expect(this.page.getByRole('main')).toContainText(
      `${this.text.checkYourPhone.phoneEnding} ${lastFourDigits}`
    )
  }

  /**
   * Open "Problems with the security code?" and follow its link.
   * @returns {Promise<void>}
   */
  async openGetSecurityCode() {
    await this.problemsWithCode.click()
    await this.sendCodeAgainLink.click()
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
