import { test } from './fixtures.js'
import { config } from '../../config.js'
import { MobileNumberPage } from '../../page-objects/identity/mobile-number-page.js'
import { SignOutPage } from '../../page-objects/identity/sign-out-page.js'
import { RunnerPage } from '../../page-objects/runner/runner-page.js'
import { SignedOutPage } from '../../page-objects/runner/signed-out-page.js'
import { RecoveryJourney } from '../../helpers/account-recovery.js'
import { AccountJourney } from '../../helpers/account-settings.js'
import {
  enterEmailAndCode,
  getSignInFormPath,
  signIn,
  startSignIn
} from '../../helpers/citizen-sign-in.js'
import {
  clearCodeRequestLimits,
  newTestEmail,
  otherTestPhoneNumber
} from '../../helpers/identity.js'
import { hasMongo } from '../../helpers/mongo.js'

// Sonar rule S2699 does not see checks made inside page object and journey
// methods, such as expectErrors(), so it reports the tests below that check
// only that way as having no assertions. Those tests are marked NOSONAR.

// The parts of forms-identity that account recovery changed, besides the
// recovery journey itself
test.describe('Sign-in after the account recovery changes', () => {
  test('a sign-in created with a mobile number can sign in again', /* NOSONAR */ async ({
    account,
    page
  }) => {
    // The account fixture creates the sign-in in a browser of its own
    await enterEmailAndCode(await startSignIn(page), account.email)

    const runnerPage = new RunnerPage(page)
    await runnerPage.expectOnForm(await getSignInFormPath())
    await runnerPage.expectSignedInAs(account.email)
  })

  test('the email address can be changed on the account page', /* NOSONAR */ async ({
    account,
    page,
    browser
  }) => {
    const newEmail = newTestEmail('changed')
    await signIn(page, account.email)

    const accountJourney = new AccountJourney(page)
    await accountJourney.open(account.email)
    await accountJourney.changeEmail(account, newEmail)

    const otherContext = await browser.newContext()
    const otherPage = await otherContext.newPage()
    await enterEmailAndCode(await startSignIn(otherPage), newEmail)
    await new RunnerPage(otherPage).expectSignedInAs(newEmail)
    await otherContext.close()
  })

  test('the mobile number can be changed on the account page', /* NOSONAR */ async ({
    account,
    page,
    browser
  }) => {
    const newPhoneNumber = otherTestPhoneNumber(account.phoneNumber)
    // An earlier test may have asked for codes for this number. Without
    // MongoDB the count cannot be reset, but this test asks for only one code
    // for it, so it is very unlikely to be locked out.
    if (hasMongo) {
      await clearCodeRequestLimits({ ...account, phoneNumber: newPhoneNumber })
    }
    await signIn(page, account.email)

    const accountJourney = new AccountJourney(page)
    await accountJourney.open(account.email)
    await accountJourney.changePhone(account, newPhoneNumber)

    // Recovery sends a code only when the email address and mobile number
    // belong to the same sign-in
    const otherContext = await browser.newContext()
    const recovery = new RecoveryJourney(await otherContext.newPage())
    await recovery.start()
    const checkPhonePage = await recovery.enterDetails(account, {
      phoneNumber: newPhoneNumber
    })
    await checkPhonePage.expectPhoneEnding(newPhoneNumber)
    await otherContext.close()
  })

  test('the sign-in can be deleted on the account page', /* NOSONAR */ async ({
    account,
    page,
    browser
  }) => {
    await signIn(page, account.email)

    const accountJourney = new AccountJourney(page)
    await accountJourney.open(account.email)
    await accountJourney.deleteSignIn(account)

    // The address no longer belongs to a sign-in, so after its code the user
    // is asked for a mobile number to create a new one
    const otherContext = await browser.newContext()
    const otherPage = await otherContext.newPage()
    await enterEmailAndCode(await startSignIn(otherPage), account.email)
    await new MobileNumberPage(otherPage).expectToBeShown()
    await otherContext.close()
  })

  test('deleting the sign-in signs the user out of forms-runner', /* NOSONAR */ async ({
    account,
    page
  }) => {
    await signIn(page, account.email)

    const accountJourney = new AccountJourney(page)
    await accountJourney.open(account.email)
    await accountJourney.deleteSignIn(account)

    await page.goto(`${config.FORMS_RUNNER_URL}${await getSignInFormPath()}`)
    await new RunnerPage(page).expectSignedOut(account.email)
  })

  test('signing out of forms-runner ends the sign-in', /* NOSONAR */ async ({
    account,
    page
  }) => {
    await signIn(page, account.email)

    const runnerPage = new RunnerPage(page)
    await runnerPage.signOutLink.click()
    const signOutPage = new SignOutPage(page)
    await signOutPage.expectToBeShown()
    await signOutPage.signOutButton.click()

    await new SignedOutPage(page).expectToBeShown()
    await page.goto(`${config.FORMS_RUNNER_URL}${await getSignInFormPath()}`)
    await runnerPage.expectSignedOut(account.email)
  })
})
