/**
 * MongoDB connection utility.
 *
 * Exports two things:
 *  - connectMongo() — call this once at app startup (before app.listen) to open
 *    the connection. If it throws, the process exits before Express ever starts.
 *  - getDb(name)    — call this inside any model to get a handle on a specific
 *    database. The MongoClient manages an internal connection pool automatically,
 *    so you never need to open or close connections per-request.
 *
 * Contrast with MySQL (util/database.ts): mysql2 exposes the pool directly and
 * you call pool.execute() in models. MongoDB's equivalent is client.db().collection().
 */
import 'dotenv/config';
import { MongoClient, ServerApiVersion } from 'mongodb';

const uri = process.env.MONGO_URI!;

// One client for the lifetime of the process — not one per request.
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// Flipped to true only after client.connect() succeeds. Used by getDb() as a
// guard so that calling it before the connection is established fails loudly
// instead of silently returning a handle whose queries would never work.
let connected = false;

/** Opens the connection. Call once in app.ts before app.listen(). */
export async function connectMongo() {
  await client.connect();
  connected = true;
  console.log('Connected to MongoDB');

  // Test query — lists all collection names in the 'sample_mflix' database.
  // Remove this once you're confident the connection works.
  const collections = await getDb('sample_mflix').listCollections().toArray();
  console.log('Collections in "sample_mflix" db:', collections.map(c => c.name));
}

/**
 * Returns a Db handle. Pass the database name you want to query.
 * Example: getDb('modernshop').collection('products').find({})
 *
 * Throws if called before connectMongo() has finished. On the normal HTTP path
 * this can't happen (app.listen only runs after connectMongo resolves), so this
 * guard only catches mistakes: a model calling getDb() at import time, a test
 * skipping startup, or a future refactor that drops the `await`.
 */
export function getDb(name: string) {
  if (!connected) {
    throw new Error('getDb() called before connectMongo() — connect first.');
  }
  return client.db(name);
}
