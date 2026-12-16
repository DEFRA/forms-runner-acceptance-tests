import { expect } from '@playwright/test'

import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/**
 * Shown in place of a new security code when too many codes have been sent to
 * the same mobile number or email address.
 */
export class LockedOutPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {string} path The page's path after /interaction/{uid}/, which is
   * the address the request for a new code was sent to.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, path, language = 'en') {
    super(page, language, path, IDENTITY_TEXT[language].lockedOut.heading)
  }

  /**
   * Check the page says how long is left until a code can be sent again.
   * @param {string} duration The time left as the page words it, such as
   * "2 hours".
   * @returns {Promise<void>}
   */
  async expectTimeLeft(duration) {
    const text = this.text.lockedOut
    const main = this.page.getByRole('main')
    await expect(main).toContainText(text.body)
    await expect(main).toContainText(`${text.tryAgainIn} ${duration}.`)
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
