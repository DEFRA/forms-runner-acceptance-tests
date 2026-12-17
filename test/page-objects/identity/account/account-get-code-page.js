import { IdentityPage } from '../identity-page.js'
import { IDENTITY_TEXT } from '../identity-text.js'

/**
 * The first page of a change on the account page. Its button sends a
 * security code to the user, to check it is them.
 */
export class AccountGetCodePage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {string} path The page's path, such as /account/change-email.
   * @param {string} buttonText Text of the button that sends the code.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, path, buttonText, language = 'en') {
    super(page, language, path, IDENTITY_TEXT[language].account.getCodeHeading)
    this.getCodeButton = page.getByRole('button', {
      name: buttonText,
      exact: true
    })
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from '../identity-text.js'
 */
