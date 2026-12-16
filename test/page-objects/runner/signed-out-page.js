import { expect } from '@playwright/test'

import { RunnerPage } from './runner-page.js'

/** The page forms-runner shows once the user has signed out */
export class SignedOutPage extends RunnerPage {
  /**
   * @param {Page} page Playwright page.
   */
  constructor(page) {
    super(page)
    this.heading = page.getByRole('heading', {
      level: 1,
      name: 'You have signed out'
    })
  }

  /**
   * Check the browser is on this page.
   * @returns {Promise<void>}
   */
  async expectToBeShown() {
    await expect(this.page).toHaveURL(/\/auth\/signed-out(?:[?#]|$)/)
    await expect(this.heading).toBeVisible()
  }
}

/**
 * @import {Page} from '@playwright/test'
 */
