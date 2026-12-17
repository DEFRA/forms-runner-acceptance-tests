import { expect } from '@playwright/test'

import { IDENTITY_TEXT } from './identity-text.js'
import { SecurityCodePage } from './security-code-page.js'

/** Asks for the recovery code sent to the new email address */
export class CheckNewEmailPage extends SecurityCodePage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    super(
      page,
      language,
      'recover/check-new-email',
      IDENTITY_TEXT[language].checkYourEmail.heading
    )
    this.sendCodeAgainButton = page.getByRole('button', {
      name: IDENTITY_TEXT[language].checkNewEmail.sendCodeAgainButton
    })
  }

  /**
   * Check the page names the email address the code was sent to.
   * @param {string} email Email address the code was sent to.
   * @returns {Promise<void>}
   */
  async expectSentTo(email) {
    await expect(this.page.getByRole('main')).toContainText(
      `${this.text.checkYourEmail.sentTo} ${email}`
    )
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
