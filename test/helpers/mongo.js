import { MongoClient } from 'mongodb'

import { config } from '../config.js'

/**
 * Direct access to the test harness's MongoDB, for what the services offer no
 * API for: reading audit records, ending a sign-in early and clearing the
 * limits on code requests. The harness runs MongoDB as a one-member replica
 * set, so a client outside Docker has to connect to it directly.
 */

/**
 * Connect, run the work against the named database, and disconnect.
 * @template T
 * @param {string} name Database name.
 * @param {(db: Db) => Promise<T>} work Work to run.
 * @returns {Promise<T>} What the work returned.
 */
export async function withDatabase(name, work) {
  const client = new MongoClient(config.MONGO_URI)
  try {
    return await work(client.db(name))
  } finally {
    await client.close()
  }
}

/**
 * @import {Db} from 'mongodb'
 */
