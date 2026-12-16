import { expect } from '@playwright/test'

import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/**
 * Shown when a security code has expired or has been used up by wrong
 * guesses. Its button sends a new code.
 */
export class CodeExpiredPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {string} path The page's path after /interaction/{uid}/, as each
   * code has its own expired page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, path, language = 'en') {
    const text = IDENTITY_TEXT[language].codeExpired
    super(page, language, path, text.heading)
    this.sendNewCodeButton = page.getByRole('button', { name: text.button })
  }

  /**
   * Check the page names the email address the code was sent to.
   * @param {string} email Email address the code was sent to.
   * @returns {Promise<void>}
   */
  async expectSentToEmail(email) {
    await expect(this.page.getByRole('main')).toContainText(
      `${this.text.codeExpired.sentToEmail} ${email}`
    )
  }

  /**
   * Check the page names the last 4 digits of the number the code went to.
   * @param {string} phoneNumber Mobile number the code was sent to.
   * @returns {Promise<void>}
   */
  async expectSentToPhoneEnding(phoneNumber) {
    const lastFourDigits = phoneNumber.replace(/\D/g, '').slice(-4)
    await expect(this.page.getByRole('main')).toContainText(
      `${this.text.codeExpired.sentToPhone} ${lastFourDigits}`
    )
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
