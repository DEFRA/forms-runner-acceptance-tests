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
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
