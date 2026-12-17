import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/** The first page of sign-in, which asks for the email address */
export class SignInEmailPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].signInEmail
    super(page, language, 'email', text.heading)
    this.emailInput = page.getByRole('textbox', { name: text.emailLabel })
    this.cantAccessEmailLink = page.getByRole('link', {
      name: text.cantAccessEmailLink
    })
    this.switchLanguageLink = page.getByRole('link', {
      name: this.text.switchLanguageLink,
      exact: true
    })
  }

  /**
   * Enter an email address and continue.
   * @param {string} email Email address.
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
