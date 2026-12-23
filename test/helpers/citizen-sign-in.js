import { createHash } from 'node:crypto'

import { expect } from '@playwright/test'

import { config } from '../config.js'
import { CheckYourEmailPage } from '../page-objects/identity/check-your-email-page.js'
import { MobileNumberPage } from '../page-objects/identity/mobile-number-page.js'
import { SignInEmailPage } from '../page-objects/identity/sign-in-email-page.js'
import { RunnerPage } from '../page-objects/runner/runner-page.js'
import { OTP_PURPOSE, getTestOtp, newTestAccount } from './identity.js'
import {
  getTestFormDefinitionIds,
  loadTestFormDefinition
} from './live-form-manager.js'
import { withDatabase } from './mongo.js'

/**
 * Sign-in to forms-runner. The runner sends the user to forms-identity-ui to
 * sign in, then back to the page they asked for.
 */

/**
 * The form to sign in from where TEST_FORM_DEFINITION_IDS is not set. The test
 * harness seeds it (see test-harness/run-harness.sh in forms-development-tools)
 * with a draft only, so its draft preview is used.
 * @type {SignInForm}
 */
const TEST_HARNESS_FORM = {
  path: '/form/preview/draft/components',
  startPage: '/summary'
}

/**
 * The form to sign in from, kept so each worker loads it only once.
 * @type {Promise<SignInForm> | undefined}
 */
let signInForm

/**
 * Load the form to sign in from: the live version of the first of
 * TEST_FORM_DEFINITION_IDS, which live-form-manager.spec.js also uses, or the
 * test harness's form if there are none. The tests only sign in from it and
 * return to it. They do not fill it in, so it can be any live form.
 * @returns {Promise<SignInForm>} Form to sign in from.
 */
async function loadSignInForm() {
  const [formId] = getTestFormDefinitionIds()
  if (!formId) {
    return TEST_HARNESS_FORM
  }

  const { slug, definition } = await loadTestFormDefinition(formId)
  const startPage = definition.pages[0]?.path
  if (!startPage) {
    throw new Error(`Form ${slug} (${formId}) has no start page path`)
  }
  return { path: `/form/${slug}`, startPage }
}

/**
 * Get the form to sign in from.
 * @returns {Promise<SignInForm>} Form to sign in from.
 */
function getSignInForm() {
  signInForm ??= loadSignInForm()
  return signInForm
}

/**
 * Get the path of the form that startSignIn signs in from and returns to.
 * @returns {Promise<string>} Path, without a page.
 */
export async function getSignInFormPath() {
  const { path } = await getSignInForm()
  return path
}

/**
 * Start sign-in from the runner and wait for the sign-in email page. The user
 * is returned to the form at getSignInFormPath() afterwards.
 * @param {Page} page Playwright page.
 * @param {Language} [language] Language to sign in in.
 * @returns {Promise<SignInEmailPage>} Sign-in email page.
 */
export async function startSignIn(page, language = 'en') {
  const { path, startPage } = await getSignInForm()
  const returnUrl = encodeURIComponent(`${path}${startPage}`)
  await page.goto(
    `${config.FORMS_RUNNER_URL}/auth/sign-in?returnUrl=${returnUrl}`
  )

  const englishPage = new SignInEmailPage(page)
  await englishPage.expectToBeShown()
  if (language === 'en') {
    return englishPage
  }

  await englishPage.switchLanguageLink.click()
  const emailPage = new SignInEmailPage(page, language)
  await emailPage.expectToBeShown()
  return emailPage
}

/**
 * Enter the email address on the sign-in email page and then its security
 * code. Afterwards the runner is shown if the address belongs to a sign-in,
 * or the mobile number page if it does not.
 * @param {SignInEmailPage} emailPage Sign-in email page, already shown.
 * @param {string} email Email address.
 * @returns {Promise<void>}
 */
export async function enterEmailAndCode(emailPage, email) {
  await emailPage.enterEmail(email)

  const codePage = new CheckYourEmailPage(emailPage.page, emailPage.language)
  await codePage.expectToBeShown()
  await codePage.enterCode(
    await getTestOtp(email, OTP_PURPOSE.signInVerifyEmail)
  )
}

/**
 * Sign in to the runner as an existing sign-in.
 * @param {Page} page Playwright page.
 * @param {string} email The sign-in's email address.
 * @returns {Promise<void>}
 */
export async function signIn(page, email) {
  await enterEmailAndCode(await startSignIn(page), email)

  const runnerPage = new RunnerPage(page)
  await runnerPage.expectOnForm(await getSignInFormPath())
  await runnerPage.expectSignedInAs(email)
}

/**
 * Create a sign-in, by default with a new test address and test mobile
 * number. The page is left signed in to the runner.
 * @param {Page} page Playwright page.
 * @param {TestAccount} [account] Details for the new sign-in.
 * @returns {Promise<TestAccount>} Details of the new sign-in.
 */
export async function createSignIn(page, account = newTestAccount('recovery')) {
  await enterEmailAndCode(await startSignIn(page), account.email)

  const mobileNumberPage = new MobileNumberPage(page)
  await mobileNumberPage.expectToBeShown()
  await mobileNumberPage.enterPhoneNumber(account.phoneNumber)

  const runnerPage = new RunnerPage(page)
  await runnerPage.expectOnForm(await getSignInFormPath())
  await runnerPage.expectSignedInAs(account.email)
  return account
}

/**
 * Get the uid of the sign-in a forms-identity-ui sign-in page belongs to.
 * @param {Page} page Playwright page, on a sign-in page.
 * @returns {string} Uid of the sign-in.
 */
export function signInUid(page) {
  const uid = /\/interaction\/([^/?#]+)/.exec(page.url())?.[1]
  if (!uid) {
    throw new Error(`${page.url()} is not a page of a sign-in`)
  }
  return uid
}

/**
 * Get the id forms-identity-api knows a sign-in by. forms-identity-ui sends
 * it a SHA-256 hash of the uid instead of the uid itself (see hash-id.js in
 * forms-identity-ui), so this is the id in its database and audit records.
 * @param {string} uid Uid of the sign-in.
 * @returns {string} Hashed uid.
 */
export function hashedSignInUid(uid) {
  return createHash('sha256').update(uid).digest('base64url')
}

/**
 * End a sign-in as if its time had run out, by deleting it from
 * forms-identity-api's database. A sign-in otherwise lasts an hour.
 * @param {string} uid Uid of the sign-in.
 * @returns {Promise<void>}
 */
export async function expireSignIn(uid) {
  const { deletedCount } = await withDatabase('forms-identity-api', (db) => {
    /** @type {Collection<{ _id: string }>} */
    const interactions = db.collection('interaction')
    return interactions.deleteOne({ _id: hashedSignInUid(uid) })
  })
  expect(deletedCount, `the sign-in ${uid} to expire`).toBe(1)
}

/**
 * @typedef {object} SignInForm
 * @property {string} path Path of the form, without a page.
 * @property {string} startPage Path of the page to return to after signing in,
 * after the form's path.
 */

/**
 * @import {Page} from '@playwright/test'
 * @import {Collection} from 'mongodb'
 * @import {Language} from '../page-objects/identity/identity-text.js'
 * @import {TestAccount} from './identity.js'
 */
