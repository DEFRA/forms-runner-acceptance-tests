import { IDENTITY_TEXT } from './identity-text.js'
import { SecurityCodePage } from './security-code-page.js'

/** Asks for the code sent to the address entered on the sign-in email page */
export class CheckYourEmailPage extends SecurityCodePage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    super(
      page,
      language,
      'code',
      IDENTITY_TEXT[language].checkYourEmail.heading
    )
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
