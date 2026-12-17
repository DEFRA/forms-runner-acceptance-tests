import { MongoClient } from 'mongodb'

import { config } from '../config.js'

/**
 * Direct access to the test harness's MongoDB, for what the services offer no
 * API for: reading audit records, ending a sign-in early and clearing the
 * limits on code requests. The harness runs MongoDB as a one-member replica
 * set, so a client outside Docker has to connect to it directly.
 *
 * In CDP only the service that owns a MongoDB can connect to it, so the tests
 * cannot. CDP sets MONGO_URI in every container, the tests' included, to its
 * own MongoDB, so the tests use TEST_MONGO_URI instead, which is set only
 * where they can reach MongoDB, such as with the test harness. Where it is
 * not set, the tests that cannot work without MongoDB are skipped, and the
 * others leave out the steps that use it.
 */

/** Whether TEST_MONGO_URI is set, so that the tests can use MongoDB */
export const hasMongo = config.TEST_MONGO_URI !== ''

/** Why a test that needs MongoDB is skipped */
export const NEEDS_MONGO =
  'Needs direct access to MongoDB. Set TEST_MONGO_URI to run it.'

/**
 * Connect, run the work against the named database, and disconnect.
 * @template T
 * @param {string} name Database name.
 * @param {(db: Db) => Promise<T>} work Work to run.
 * @returns {Promise<T>} What the work returned.
 */
export async function withDatabase(name, work) {
  if (!hasMongo) {
    throw new Error(
      `TEST_MONGO_URI environment variable is required to use the ${name} database`
    )
  }

  const client = new MongoClient(config.TEST_MONGO_URI)
  try {
    return await work(client.db(name))
  } finally {
    await client.close()
  }
}

/**
 * @import {Db} from 'mongodb'
 */
