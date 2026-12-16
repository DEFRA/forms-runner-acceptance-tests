import { IdentityPage } from './identity-page.js'
import { IDENTITY_TEXT } from './identity-text.js'

/** Asks the user to confirm they want to sign out */
export class SignOutPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    const text = IDENTITY_TEXT[language].signOut
    super(page, language, '/session/end', text.heading)
    this.signOutButton = page.getByRole('button', {
      name: text.button,
      exact: true
    })
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
