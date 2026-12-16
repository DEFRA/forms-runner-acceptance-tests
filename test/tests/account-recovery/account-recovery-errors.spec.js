import { expect, test } from './fixtures.js'
import { CantAccessEmailPage } from '../../page-objects/identity/cant-access-email-page.js'
import { CheckYourPhonePage } from '../../page-objects/identity/check-your-phone-page.js'
import { GetSecurityCodePage } from '../../page-objects/identity/get-security-code-page.js'
import { IDENTITY_TEXT } from '../../page-objects/identity/identity-text.js'
import { MobileNumberPage } from '../../page-objects/identity/mobile-number-page.js'
import { NewEmailPage } from '../../page-objects/identity/new-email-page.js'
import { SignInEmailPage } from '../../page-objects/identity/sign-in-email-page.js'
import {
  createSignIn,
  enterEmailAndCode
} from '../../helpers/citizen-sign-in.js'
import {
  OTP_PURPOSE,
  getTestOtp,
  newTestEmail,
  newTestPhoneNumber,
  otherTestPhoneNumber,
  wrongCode
} from '../../helpers/identity.js'

const errors = IDENTITY_TEXT.en.errors

/** A badly formed email address */
const BAD_EMAIL = 'not-an-email'

/** A landline number Ofcom keeps for drama, which is not a mobile number */
const LANDLINE = '01632 960001'

// Sonar rule S2699 does not see checks made inside page object and journey
// methods, such as expectErrors(), so it reports the tests below that check
// only that way as having no assertions. Those tests are marked NOSONAR.

test.describe('Account recovery details page errors', () => {
  test('submitting no details shows an error for each field', async ({
    recovery
  }) => {
    const cantAccessPage = await recovery.start()
    await cantAccessPage.continueButton.click()

    await cantAccessPage.expectErrors(
      errors.emailRequired,
      errors.phoneRequired
    )
    await expect(cantAccessPage.emailInput).toHaveAccessibleDescription(
      new RegExp(errors.emailRequired)
    )
    await expect(cantAccessPage.phoneInput).toHaveAccessibleDescription(
      new RegExp(errors.phoneRequired)
    )
  })

  test('a badly formed email address and a landline number show both format errors and keep the values', async ({
    recovery
  }) => {
    const cantAccessPage = await recovery.start()
    await cantAccessPage.enterDetails(BAD_EMAIL, LANDLINE)

    await cantAccessPage.expectErrors(errors.emailFormat, errors.phoneFormat)
    await expect(cantAccessPage.emailInput).toHaveValue(BAD_EMAIL)
    await expect(cantAccessPage.phoneInput).toHaveValue(LANDLINE)
  })

  test('a badly formed email address with a mobile number shows only the email address error', /* NOSONAR */ async ({
    recovery
  }) => {
    const cantAccessPage = await recovery.start()
    await cantAccessPage.enterDetails(BAD_EMAIL, newTestPhoneNumber())

    await cantAccessPage.expectErrors(errors.emailFormat)
  })

  test('an email address with a badly formed mobile number shows only the mobile number error', /* NOSONAR */ async ({
    recovery
  }) => {
    const cantAccessPage = await recovery.start()
    await cantAccessPage.enterDetails(newTestEmail('unknown'), '12345')

    await cantAccessPage.expectErrors(errors.phoneFormat)
  })

  test('an email address with no sign-in shows the no match page and sends no code', async ({
    recovery
  }) => {
    const email = newTestEmail('unknown')
    const phoneNumber = newTestPhoneNumber()

    await recovery.start()
    const noMatchPage = await recovery.enterDetailsWithoutMatch(
      email,
      phoneNumber
    )

    await noMatchPage.expectDetails(email, phoneNumber)
    await expect(
      getTestOtp(email, OTP_PURPOSE.recoveryVerifyPhone)
    ).rejects.toThrow(/No RECOVERY_VERIFY_PHONE security code/)
  })

  test('the email address of a sign-in with the wrong mobile number shows the no match page and sends no code', async ({
    account,
    recovery
  }) => {
    const phoneNumber = otherTestPhoneNumber(account.phoneNumber)

    await recovery.start()
    const noMatchPage = await recovery.enterDetailsWithoutMatch(
      account.email,
      phoneNumber
    )

    await noMatchPage.expectDetails(account.email, phoneNumber)
    await expect(
      getTestOtp(account.email, OTP_PURPOSE.recoveryVerifyPhone)
    ).rejects.toThrow(/No RECOVERY_VERIFY_PHONE security code/)
  })

  test('"Enter a different email address or mobile phone number" goes back to an empty recovery details page', async ({
    recovery,
    page
  }) => {
    await recovery.start()
    const noMatchPage = await recovery.enterDetailsWithoutMatch(
      newTestEmail('unknown'),
      newTestPhoneNumber()
    )
    await noMatchPage.tryAgainLink.click()

    const cantAccessPage = new CantAccessEmailPage(page)
    await cantAccessPage.expectToBeShown()
    await expect(cantAccessPage.emailInput).toHaveValue('')
    await expect(cantAccessPage.phoneInput).toHaveValue('')
  })

  test('"Create a new sign-in" asks for a new email address and then offers the mobile number entered', async ({
    recovery,
    page
  }) => {
    const phoneNumber = newTestPhoneNumber()

    await recovery.start()
    const noMatchPage = await recovery.enterDetailsWithoutMatch(
      newTestEmail('unknown'),
      phoneNumber
    )
    await noMatchPage.createSignInButton.click()

    const emailPage = new SignInEmailPage(page)
    await emailPage.expectToBeShown()
    await expect(emailPage.emailInput).toHaveValue('')

    await enterEmailAndCode(emailPage, newTestEmail('registered'))
    const mobileNumberPage = new MobileNumberPage(page)
    await mobileNumberPage.expectToBeShown()
    await expect(mobileNumberPage.phoneInput).toHaveValue(phoneNumber)
  })
})

test.describe('Account recovery text message code errors', () => {
  test('no code, a badly formed code and a wrong code each show their error', /* NOSONAR */ async ({
    account,
    recovery
  }) => {
    await recovery.start()
    const checkPhonePage = await recovery.enterDetails(account)
    const code = await getTestOtp(
      account.email,
      OTP_PURPOSE.recoveryVerifyPhone
    )

    await checkPhonePage.continueButton.click()
    await checkPhonePage.expectErrors(errors.codeRequired)

    await checkPhonePage.enterCode('12ab')
    await checkPhonePage.expectErrors(errors.codeFormat)

    await checkPhonePage.enterWrongCode(wrongCode(code))
  })

  // A code also expires 15 minutes after it is sent, which leads to the same
  // page. These tests do not wait for that.
  test('too many wrong codes show the expired code page, from which a new code works', /* NOSONAR */ async ({
    account,
    recovery,
    page
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)

    const expiredPage = await recovery.useUpPhoneCode(account)
    await expiredPage.expectSentToPhoneEnding(account.phoneNumber)
    await expiredPage.sendNewCodeButton.click()

    const getSecurityCodePage = new GetSecurityCodePage(page)
    await getSecurityCodePage.expectToBeShown()
    await getSecurityCodePage.getSecurityCodeButton.click()
    await new CheckYourPhonePage(page).expectToBeShown()
    await recovery.enterPhoneCode(account)
  })

  test('a code no longer works once a new one has been sent', async ({
    account,
    recovery
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)
    const firstCode = await getTestOtp(
      account.email,
      OTP_PURPOSE.recoveryVerifyPhone
    )

    const checkPhonePage = await recovery.resendPhoneCode()
    await checkPhonePage.enterWrongCode(firstCode)
    await expect(checkPhonePage.codeNotCorrectError).toBeVisible()

    await recovery.enterPhoneCode(account)
  })
})

test.describe('Account recovery new email address errors', () => {
  test('no address and a badly formed address each show their error', /* NOSONAR */ async ({
    account,
    recovery
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)
    const newEmailPage = await recovery.enterPhoneCode(account)

    await newEmailPage.continueButton.click()
    await newEmailPage.expectErrors(errors.newEmailRequired)

    await newEmailPage.enterEmail(BAD_EMAIL)
    await newEmailPage.expectErrors(errors.emailFormat)
  })

  test('the current address, in any case, shows that it is the same as the current address', /* NOSONAR */ async ({
    account,
    recovery
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)
    const newEmailPage = await recovery.enterPhoneCode(account)

    await newEmailPage.enterEmail(account.email.toUpperCase())

    await newEmailPage.expectErrors(errors.sameAsCurrentEmail)
  })

  test('an address used by another sign-in shows that it is already used', /* NOSONAR */ async ({
    account,
    otherAccount,
    recovery
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)
    const newEmailPage = await recovery.enterPhoneCode(account)

    await newEmailPage.enterEmail(otherAccount.email)

    await newEmailPage.expectErrors(errors.emailAlreadyTaken)
  })

  test('opening the new email address page before the text message code is entered goes back to the recovery details page', /* NOSONAR */ async ({
    account,
    recovery,
    page
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)

    await recovery.open('recover/new-email')

    await new CantAccessEmailPage(page).expectToBeShown()
  })
})

test.describe('Account recovery email code errors', () => {
  test('no code, a badly formed code and a wrong code each show their error', /* NOSONAR */ async ({
    account,
    newEmail,
    recovery
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)
    await recovery.enterPhoneCode(account)
    const checkNewEmailPage = await recovery.enterNewEmail(newEmail)
    const code = await getTestOtp(newEmail, OTP_PURPOSE.recoveryVerifyEmail)

    await checkNewEmailPage.continueButton.click()
    await checkNewEmailPage.expectErrors(errors.codeRequired)

    await checkNewEmailPage.enterCode('1')
    await checkNewEmailPage.expectErrors(errors.codeFormat)

    await checkNewEmailPage.enterWrongCode(wrongCode(code))
  })

  // A code also expires 15 minutes after it is sent, which leads to the same
  // page. These tests do not wait for that. Sending a new code from this page
  // is tested in account-recovery.spec.js.
  test('too many wrong codes show the expired code page with the new address', /* NOSONAR */ async ({
    account,
    newEmail,
    recovery
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)
    await recovery.enterPhoneCode(account)
    await recovery.enterNewEmail(newEmail)

    const expiredPage = await recovery.useUpEmailCode(newEmail)

    await expiredPage.expectSentToEmail(newEmail)
  })

  test('if another sign-in takes the new address before its code is entered, the new email address page says it is already used', /* NOSONAR */ async ({
    account,
    newEmail,
    recovery,
    page,
    browser
  }) => {
    await recovery.start()
    await recovery.enterDetails(account)
    await recovery.enterPhoneCode(account)
    const checkNewEmailPage = await recovery.enterNewEmail(newEmail)

    const otherContext = await browser.newContext()
    await createSignIn(await otherContext.newPage(), {
      email: newEmail,
      phoneNumber: newTestPhoneNumber()
    })
    await otherContext.close()

    await checkNewEmailPage.enterCode(
      await getTestOtp(newEmail, OTP_PURPOSE.recoveryVerifyEmail)
    )

    // The new email address page is shown at the address of "Check your
    // email", so only its heading and error are checked
    await new NewEmailPage(page).expectErrors(errors.emailAlreadyTaken)
  })

  for (const path of ['recover/check-new-email', 'recover/email-changed']) {
    test(`opening ${path} before the journey reaches it goes back to the recovery details page`, /* NOSONAR */ async ({
      recovery,
      page
    }) => {
      await recovery.start()

      await recovery.open(path)

      await new CantAccessEmailPage(page).expectToBeShown()
    })
  }
})
