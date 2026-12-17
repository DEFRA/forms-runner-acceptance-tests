import { randomInt, randomUUID } from 'node:crypto'

import { config } from '../config.js'
import { withDatabase } from './mongo.js'

/**
 * Test sign-ins for forms-identity-ui and forms-identity-api.
 *
 * An email address on the test domain is a test address. identity-api sends
 * no email or text message for a test address. It keeps each security code
 * instead, and a test reads the code back from GET /test/otp/{email}/{purpose}
 * using the shared secret OTP_TEST_READ_SECRET. A test sign-in must use an
 * Ofcom test mobile number (07700 900000 to 07700 900999). A text message
 * code is kept under the sign-in's email address. See docs/test-sign-in.md in
 * forms-identity-api.
 */

export const TEST_EMAIL_DOMAIN = 'example.forms.defra.gov.uk'

/** What a security code is for, as identity-api stores it */
export const OTP_PURPOSE = {
  signInVerifyEmail: 'SIGNIN_VERIFY_EMAIL',
  recoveryVerifyPhone: 'RECOVERY_VERIFY_PHONE',
  recoveryVerifyEmail: 'RECOVERY_VERIFY_EMAIL',
  changeEmailVerifyPhone: 'ACCOUNT_CHANGE_EMAIL_VERIFY_PHONE',
  changeEmailVerifyEmail: 'ACCOUNT_CHANGE_EMAIL_VERIFY_EMAIL',
  changePhoneVerifyEmail: 'ACCOUNT_CHANGE_PHONE_VERIFY_EMAIL',
  deleteAccountVerifyEmail: 'ACCOUNT_DELETE_ACCOUNT_VERIFY_EMAIL'
}

/**
 * Create a new test address. Each test uses its own, because identity-api
 * limits how many codes an address can be sent.
 * @param {string} [prefix] Start of the address.
 * @returns {string} Email address.
 */
export function newTestEmail(prefix = 'acceptance') {
  return `${prefix}-${randomUUID()}@${TEST_EMAIL_DOMAIN}`
}

/**
 * Pick a random Ofcom test mobile number.
 * @returns {string} Mobile number, written as 07700900nnn.
 */
export function newTestPhoneNumber() {
  return `07700900${String(randomInt(1000)).padStart(3, '0')}`
}

/**
 * Create a new test address and test mobile number, for a sign-in that does
 * not exist yet.
 * @param {string} [prefix] Start of the email address.
 * @returns {TestAccount} Details for a new sign-in.
 */
export function newTestAccount(prefix = 'acceptance') {
  return { email: newTestEmail(prefix), phoneNumber: newTestPhoneNumber() }
}

/**
 * Pick a test mobile number that is not the given one.
 * @param {string} phoneNumber Mobile number to avoid.
 * @returns {string} Mobile number, written as 07700900nnn.
 */
export function otherTestPhoneNumber(phoneNumber) {
  let other = newTestPhoneNumber()
  while (other === phoneNumber) {
    other = newTestPhoneNumber()
  }
  return other
}

/**
 * Write a UK mobile number in the form +447700900nnn.
 * @param {string} phoneNumber Mobile number, written as 07700900nnn.
 * @returns {string} Mobile number in E.164 format.
 */
export function toE164(phoneNumber) {
  return `+44${phoneNumber.replace(/\D/g, '').slice(1)}`
}

/**
 * Get the secret that lets a test read security codes from identity-api.
 * @returns {string} Shared secret.
 */
function otpTestReadSecret() {
  const secret = config.OTP_TEST_READ_SECRET
  if (!secret) {
    throw new Error(
      'OTP_TEST_READ_SECRET environment variable is required to read security codes'
    )
  }
  return secret
}

/**
 * Get the newest security code identity-api kept for a test address.
 * identity-api keeps the code before it responds, so call this once the page
 * that asks for the code is shown.
 * @param {string} email The address the code was sent to or, for a text
 * message code, the sign-in's email address.
 * @param {string} purpose One of the OTP_PURPOSE values.
 * @returns {Promise<string>} Security code.
 */
export async function getTestOtp(email, purpose) {
  const response = await fetch(
    `${config.FORMS_IDENTITY_API_URL}/test/otp/${encodeURIComponent(email)}/${purpose}`,
    { headers: { Authorization: `Bearer ${otpTestReadSecret()}` } }
  )

  if (response.status === 404) {
    throw new Error(`No ${purpose} security code is held for ${email}`)
  }
  if (!response.ok) {
    throw new Error(
      `Reading the ${purpose} security code failed with status ${response.status}`
    )
  }

  const { code } = await response.json()
  return code
}

/**
 * Get a well-formed security code that is not the given one.
 * @param {string} code Correct security code.
 * @returns {string} Wrong security code.
 */
export function wrongCode(code) {
  return code === '000000' ? '111111' : '000000'
}

/**
 * Remove the limits on how many codes can be sent to a sign-in's mobile
 * number and to these email addresses. A test that reaches a limit calls this
 * afterwards, so that a later test given the same random mobile number is not
 * locked out.
 * @param {TestAccount} account Sign-in.
 * @param {...string} emails Other email addresses.
 * @returns {Promise<void>}
 */
export async function clearCodeRequestLimits(account, ...emails) {
  const targets = [
    toE164(account.phoneNumber),
    ...[account.email, ...emails].map((email) => email.toLowerCase())
  ]
  await withDatabase('forms-identity-api', (db) =>
    db.collection('otp-lockouts').deleteMany({ target: { $in: targets } })
  )
}

/**
 * The details of a test sign-in.
 * @typedef {object} TestAccount
 * @property {string} email Email address, on the test domain.
 * @property {string} phoneNumber Ofcom test mobile number.
 */
