import { expect } from '@playwright/test'

import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/**
 * The last page of account recovery. Its button signs the user in and
 * returns them to the form.
 */
export class EmailChangedPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].emailChanged
    super(page, language, 'recover/email-changed', text.heading)
    this.returnToFormButton = page.getByRole('button', { name: text.button })
  }

  /**
   * Check the page names the new email address.
   * @param {string} email New email address.
   * @returns {Promise<void>}
   */
  async expectNewEmail(email) {
    await expect(this.page.getByRole('main')).toContainText(email)
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
