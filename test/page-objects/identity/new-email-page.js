import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/** Asks for the email address the recovered sign-in will use from now on */
export class NewEmailPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].newEmail
    super(page, language, 'recover/new-email', text.heading)
    this.emailInput = page.getByRole('textbox', { name: text.emailLabel })
  }

  /**
   * Enter the new email address and continue.
   * @param {string} email New email address.
   * @returns {Promise<void>}
   */
  async enterEmail(email) {
    await this.emailInput.fill(email)
    await this.continueButton.click()
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
