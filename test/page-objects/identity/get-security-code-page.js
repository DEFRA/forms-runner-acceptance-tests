import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/** Sends a new recovery code by text message */
export class GetSecurityCodePage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].getSecurityCode
    super(page, language, 'recover/get-security-code', text.heading)
    this.getSecurityCodeButton = page.getByRole('button', {
      name: text.button
    })
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
