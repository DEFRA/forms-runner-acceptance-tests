import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/**
 * Shown at the address of a sign-in page when the sign-in has expired, or
 * when the browser did not start it.
 */
export class TimedOutPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {string} path The page's path after /interaction/{uid}/.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, path, language = 'en') {
    super(page, language, path, IDENTITY_TEXT[language].timedOut.heading)
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
