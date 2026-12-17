import { expect } from '@playwright/test'

/**
 * Any page of forms-runner. When a user is signed in, the header shows their
 * email address and a "Sign out" link.
 */
export class RunnerPage {
  /**
   * @param {Page} page Playwright page.
   */
  constructor(page) {
    this.page = page
    this.header = page.getByRole('banner')
    this.signOutLink = this.header.getByRole('link', { name: 'Sign out' })
  }

  /**
   * Check the page is a page of a form.
   * @param {string} formPath The form's path, such as /form/my-form.
   * @returns {Promise<void>}
   */
  async expectOnForm(formPath) {
    await expect(this.page).toHaveURL((url) =>
      url.pathname.startsWith(`${formPath}/`)
    )
  }

  /**
   * Check the header shows a user is signed in.
   * @param {string} email The user's email address.
   * @returns {Promise<void>}
   */
  async expectSignedInAs(email) {
    await expect(this.signOutLink).toBeVisible()
    await expect(this.header).toContainText(email)
  }

  /**
   * Check the header does not show a user as signed in.
   * @param {string} email The user's email address.
   * @returns {Promise<void>}
   */
  async expectSignedOut(email) {
    await expect(this.signOutLink).toBeHidden()
    await expect(this.header).not.toContainText(email)
  }
}

/**
 * @import {Page} from '@playwright/test'
 */
