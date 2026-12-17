import { SecurityCodePage } from '../security-code-page.js'

/** A page of a change on the account page that asks for a security code */
export class AccountCodePage extends SecurityCodePage {
  /**
   * @param {Page} page Playwright page.
   * @param {string} path The page's path, such as
   * /account/change-email/email-code.
   * @param {string} headingText The page's h1, in the page's language.
   * @param {string} [submitButtonText] Text of the button that sends the code,
   * where it is not the usual "Continue".
   * @param {Language} [language] Language the page is shown in.
   */
  constructor(page, path, headingText, submitButtonText, language = 'en') {
    super(page, language, path, headingText, submitButtonText)
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from '../identity-text.js'
 */
