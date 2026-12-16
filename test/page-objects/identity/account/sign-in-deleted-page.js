import { IdentityPage } from '../identity-page.js'
import { IDENTITY_TEXT } from '../identity-text.js'

/** Shown once the user has deleted their sign-in */
export class SignInDeletedPage extends IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, language = 'en') {
    super(
      page,
      language,
      '/account/delete-account/email-code',
      IDENTITY_TEXT[language].account.deletedHeading
    )
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from '../identity-text.js'
 */
