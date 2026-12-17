import { expect } from '@playwright/test'

import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/**
 * Shown in place of "Check your phone" when the email address and mobile
 * number entered for recovery do not belong to the same sign-in. It keeps the
 * address of the recovery details page.
 */
export class NoMatchPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].noMatch
    super(page, language, 'recover/cant-access', text.heading)
    this.tryAgainLink = page.getByRole('link', { name: text.tryAgainLink })
    this.createSignInButton = page.getByRole('button', {
      name: text.createSignInButton
    })
  }

  /**
   * Check the page lists the details that were entered.
   * @param {string} email Email address entered.
   * @param {string} phoneNumber Mobile number entered.
   * @returns {Promise<void>}
   */
  async expectDetails(email, phoneNumber) {
    const main = this.page.getByRole('main')
    await expect(main).toContainText(email)
    await expect(main).toContainText(phoneNumber)
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
