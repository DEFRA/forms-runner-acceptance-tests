import { IdentityPage } from '../identity-page.js'

/**
 * A page of a change on the account page that asks for the new email address
 * or mobile number.
 */
export class AccountNewDetailPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {string} path The page's path, such as
   * /account/change-email/enter-email.
   * @param {string} headingText The page's h1, in the page's language.
   * @param {string} submitButtonText Text of the button that sends the new
   * detail.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, path, headingText, submitButtonText, language = 'en') {
    super(page, language, path, headingText)
    // Each of these pages has a single text box
    this.input = page.getByRole('main').getByRole('textbox')
    this.submitButton = page.getByRole('button', {
      name: submitButtonText,
      exact: true
    })
  }

  /**
   * Enter the new detail and submit it.
   * @param {string} value New email address or mobile number.
   * @returns {Promise<void>}
   */
  async enter(value) {
    await this.input.fill(value)
    await this.submitButton.click()
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from '../identity-text.js'
 */
