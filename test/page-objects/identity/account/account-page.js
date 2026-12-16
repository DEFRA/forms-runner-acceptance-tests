import { expect } from '@playwright/test'

import { IdentityPage } from '../identity-page.js'
import { IDENTITY_TEXT } from '../identity-text.js'

/**
 * The "Security settings" page, where a signed-in user can change their
 * email address or mobile number, or delete their sign-in. forms-runner
 * links to it from its homepage.
 */
export class AccountPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].account
    super(page, language, '/account', text.heading)
    this.changeEmailLink = page.getByRole('link', {
      name: text.changeEmailLink
    })
    this.changePhoneLink = page.getByRole('link', {
      name: text.changePhoneLink
    })
    this.deleteLink = page.getByRole('link', { name: text.deleteLink })
  }

  /**
   * Check the page shows a success banner with this message.
   * @param {string} message Banner message.
   * @returns {Promise<void>}
   */
  async expectSuccessBanner(message) {
    await expect(this.page.getByRole('main')).toContainText(message)
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from '../identity-text.js'
 */
