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
 * to. The sign-in pages sit under /interaction/{uid}/, where uid names the
 * sign-in attempt. The account pages and the sign-out page do not.
 */
export class IdentityPage {
  /**
   * @param {Page} page Playwright page.
   * @param {Language} language Language the page is shown in.
   * @param {string} path The page's path after /interaction/{uid}/ or, for a
   * page outside a sign-in, its path from the root, starting with /.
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
    // The "There is a problem" box at the top of a page with errors
    this.errorSummary = page
      .getByRole('alert')
      .filter({ hasText: this.text.errorSummaryTitle })
    const pathPattern = path.startsWith('/')
      ? escapeRegExp(path)
      : `/interaction/[^/]+/${escapeRegExp(path)}`
    this.urlPattern = new RegExp(`${pathPattern}(?:[?#]|$)`)
  }

  /**
   * Check the browser is on this page.
   * @returns {Promise<void>}
   */
  async expectToBeShown() {
    await expect(this.page).toHaveURL(this.urlPattern)
    await expect(this.heading).toBeVisible()
  }

  /**
   * Check the page is shown with exactly these errors in its error summary,
   * in this order.
   * @param {...string} messages Error messages.
   * @returns {Promise<void>}
   */
  async expectErrors(...messages) {
    await expect(this.heading).toBeVisible()
    await expect(this.errorSummary.getByRole('listitem')).toHaveText(messages)
  }
}

/**
 * @import {Page} from '@playwright/test'
 * @import {Language} from './identity-text.js'
 */
