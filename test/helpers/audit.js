import { expect } from '@playwright/test'

import { withDatabase } from './mongo.js'

/**
 * Audit records of forms-identity events. forms-identity-api publishes each
 * event to SNS, and forms-audit-api reads it from SQS and stores it. An event
 * forms-audit-api does not accept is sent to the dead letter queue instead of
 * being stored, so a stored record shows the event was accepted.
 * forms-audit-api has no API for reading these records: its
 * GET /audit/forms/{id} returns only the records of forms. So they are read
 * from its database, and the tests that read them need TEST_MONGO_URI.
 */

/** The audit event types of forms-identity, as forms-model names them */
export const AUDIT_EVENT = {
  accountRecovered: 'IDENTITY_ACCOUNT_RECOVERED',
  signInSuccessful: 'IDENTITY_SIGN_IN_SUCCESSFUL',
  recoveryDetailsNotMatched: 'IDENTITY_RECOVERY_DETAILS_NOT_MATCHED',
  emailAddressUpdated: 'IDENTITY_EMAIL_ADDRESS_UPDATED'
}

/**
 * How long to wait for a record. forms-audit-api polls SQS, so a record
 * usually arrives about 10 seconds after the event, but has taken over 30
 * seconds when several tests run at once.
 */
export const AUDIT_RECORD_TIMEOUT = 60000

/**
 * Read the audit records that match a filter.
 * @param {Filter<AuditRecord>} filter MongoDB filter.
 * @returns {Promise<AuditRecord[]>} Matching records.
 */
function findAuditRecords(filter) {
  return withDatabase('forms-audit-api', (db) => {
    /** @type {Collection<AuditRecord>} */
    const records = db.collection('audit-records')
    return records.find(filter, { projection: { _id: 0 } }).toArray()
  })
}

/**
 * Wait for the one audit record that matches the filter. Fails if none
 * arrives in time, or if more than one matches.
 * @param {Filter<AuditRecord>} filter MongoDB filter.
 * @returns {Promise<AuditRecord>} The matching record.
 */
export async function waitForAuditRecord(filter) {
  /** @type {AuditRecord[]} */
  let records = []
  await expect
    .poll(
      async () => {
        records = await findAuditRecords(filter)
        return records.length
      },
      {
        message: `an audit record matching ${JSON.stringify(filter)}`,
        timeout: AUDIT_RECORD_TIMEOUT
      }
    )
    .toBe(1)
  return records[0]
}

/**
 * An audit record, as forms-audit-api stores it.
 * @typedef {object} AuditRecord
 * @property {string} type One of the AUDIT_EVENT values.
 * @property {string} source Service the event came from.
 * @property {string} category Event category.
 * @property {string} entityId Id of what the event is about.
 * @property {{ id: string, displayName: string }} createdBy Who caused the
 * event.
 * @property {Record<string, unknown>} data Details of the event.
 */

/**
 * @import {Collection, Filter} from 'mongodb'
 */
