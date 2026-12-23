import { expect, test } from './fixtures.js'
import { AccountJourney } from '../../helpers/account-settings.js'
import { AUDIT_EVENT, waitForAuditRecord } from '../../helpers/audit.js'
import {
  getSignInFormPath,
  hashedSignInUid,
  signIn,
  signInUid
} from '../../helpers/citizen-sign-in.js'
import {
  newTestEmail,
  newTestPhoneNumber,
  otherTestPhoneNumber,
  toE164
} from '../../helpers/identity.js'
import { NEEDS_MONGO, hasMongo } from '../../helpers/mongo.js'

/** The audit fields every forms-identity event has */
const IDENTITY_EVENT = {
  source: 'FORMS_IDENTITY',
  category: 'AUTHENTICATION'
}

// forms-audit-api can take up to a minute to store a record, and the
// recovery test waits for two
test.describe.configure({ timeout: 150000 })

// forms-audit-api sends an event it does not accept to its dead letter queue
// instead of storing it, so each record found shows the event was accepted
test.describe('Audit of account recovery', () => {
  // forms-audit-api has no API that returns these records, so they are read
  // from its database
  test.skip(!hasMongo, NEEDS_MONGO)

  test('a recovery records that the sign-in was recovered and then signed in', async ({
    account,
    newEmail,
    recovery
  }) => {
    await recovery.changeEmail(account, newEmail)
    const runnerPage = await recovery.returnToForm()
    await runnerPage.expectOnForm(await getSignInFormPath())

    const recovered = await waitForAuditRecord({
      type: AUDIT_EVENT.accountRecovered,
      'data.changed.old': account.email
    })
    expect(recovered).toMatchObject({
      ...IDENTITY_EVENT,
      data: {
        phone: toE164(account.phoneNumber),
        changed: { old: account.email, new: newEmail }
      }
    })

    const signedIn = await waitForAuditRecord({
      type: AUDIT_EVENT.signInSuccessful,
      'data.email': newEmail
    })
    expect(signedIn).toMatchObject({
      ...IDENTITY_EVENT,
      data: { accountId: recovered.data.accountId }
    })
  })

  test('an email address with no sign-in records that the details did not match, because the email address was not found', async ({
    recovery,
    page
  }) => {
    await recovery.start()
    const uid = signInUid(page)
    await recovery.enterDetailsWithoutMatch(
      newTestEmail('unknown'),
      newTestPhoneNumber()
    )

    const record = await waitForAuditRecord({
      type: AUDIT_EVENT.recoveryDetailsNotMatched,
      'data.uid': hashedSignInUid(uid)
    })
    expect(record).toMatchObject({
      ...IDENTITY_EVENT,
      data: { reason: 'EMAIL_NOT_FOUND' }
    })
  })

  test('the email address of a sign-in with the wrong mobile number records that the details did not match, because the mobile number did not', async ({
    account,
    recovery,
    page
  }) => {
    await recovery.start()
    const uid = signInUid(page)
    await recovery.enterDetailsWithoutMatch(
      account.email,
      otherTestPhoneNumber(account.phoneNumber)
    )

    const record = await waitForAuditRecord({
      type: AUDIT_EVENT.recoveryDetailsNotMatched,
      'data.uid': hashedSignInUid(uid)
    })
    expect(record).toMatchObject({
      ...IDENTITY_EVENT,
      data: { reason: 'PHONE_NOT_MATCHED' }
    })
  })

  test('changing the email address on the account page still records that it was changed', async ({
    account,
    newEmail,
    page
  }) => {
    await signIn(page, account.email)
    const accountJourney = new AccountJourney(page)
    await accountJourney.open(account.email)
    await accountJourney.changeEmail(account, newEmail)

    const record = await waitForAuditRecord({
      type: AUDIT_EVENT.emailAddressUpdated,
      'data.changed.old': account.email
    })
    expect(record).toMatchObject({
      ...IDENTITY_EVENT,
      data: { changed: { old: account.email, new: newEmail } }
    })
  })
})
