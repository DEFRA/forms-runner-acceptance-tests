import { expect } from '@playwright/test'

import { IdentityPage } from './identity-page.js'

/**
 * A page that asks for a 6 digit security code sent by email or text
 * message.
 */
export class SecurityCodePage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} language Language the page is shown in.
   * @param {string} path The page's path after /interaction/{uid}/.
   * @param {string} headingText The page's h1, in the page's language.
   * @param {string} [submitButtonText] Text of the button that sends the code,
   * where it is not the usual "Continue".
   */
  constructor(page, language, path, headingText, submitButtonText) {
    super(page, language, path, headingText)
    this.submitButton = submitButtonText
      ? page.getByRole('button', { name: submitButtonText, exact: true })
      : this.continueButton
    this.codeInput = page.getByRole('textbox', {
      name: this.text.securityCodeLabel
    })
    this.problemsWithCode = page.getByText(this.text.problemsWithCode)
    this.codeSentBanner = page.getByText(this.text.codeSentBanner)
    this.codeNotCorrectError = page
      .getByRole('alert')
      .filter({ hasText: this.text.codeNotCorrectError })
  }

  /**
   * Enter a code and submit it.
   * @param {string} code Security code.
   * @returns {Promise<void>}
   */
  async enterCode(code) {
    await this.codeInput.fill(code)
    await this.submitButton.click()
  }

  /**
   * Enter a code the server rejects, and wait until the page has been shown
   * again with the error. The page is shown again with an empty code box, so
   * an empty box shows the new page has loaded: the old page still has the
   * code that was typed, and may already show the error from an earlier
   * attempt.
   * @param {string} code Security code that is not correct.
   * @returns {Promise<void>}
   */
  async enterWrongCode(code) {
    await this.enterCode(code)
    await expect(this.codeInput).toHaveValue('')
    await expect(this.codeNotCorrectError).toBeVisible()
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
