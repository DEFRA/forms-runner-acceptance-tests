import { expect } from '@playwright/test'

import { IDENTITY_TEXT } from './identity-text.js'

/**
 * Escape the characters that have a special meaning in a regular expression.
 * @param {string} value Text to match literally.
 * @returns {string} Escaped text.
 */
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)
}

/**
 * A page of forms-identity-ui, the sign-in service forms-runner sends users
 * to. Each page sits under /interaction/{uid}/, where uid names the sign-in
 * attempt.
 */
export class IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} language Language the page is shown in.
   * @param {string} path The page's path after /interaction/{uid}/.
   * @param {string} headingText The page's h1, in the page's language.
   */
  constructor(page, language, path, headingText) {
    this.page = page
    this.language = language
    this.text = IDENTITY_TEXT[language]
    this.heading = page.getByRole('heading', { level: 1, name: headingText })
    this.continueButton = page.getByRole('button', {
      name: this.text.continueButton,
      exact: true
    })
    this.urlPattern = new RegExp(
      `/interaction/[^/]+/${escapeRegExp(path)}(?:[?#]|$)`
    )
  }

  /**
   * Check the browser is on this page.
   * @returns {Promise<void>}
   */
  async expectToBeShown() {
    await expect(this.page).toHaveURL(this.urlPattern)
    await expect(this.heading).toBeVisible()
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
