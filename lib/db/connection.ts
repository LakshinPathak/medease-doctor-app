/**
 * MongoDB Connection Module
 *
 * Implements a singleton connection pattern using a global cache.
 * This prevents multiple connections during Next.js hot-reloads in
 * development, where each module re-evaluation would otherwise
 * create a new database connection.
 *
 * The connection string is read from the MONGODB_URI environment variable.
 * Database: doctor_app_v2 (specified in the connection string)
 */

import mongoose from "mongoose";

/** MongoDB connection string from environment variables */
const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

/** Shape of the cached mongoose connection */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

/** Extend the global scope to persist cache across hot reloads */
declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

/** Initialize or reuse the global connection cache */
const cached: MongooseCache = global.mongooseCache ?? { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

/**
 * Connect to MongoDB using a cached connection.
 *
 * - If a connection already exists, it is returned immediately.
 * - If a connection promise is pending, it is awaited.
 * - If no connection exists, a new one is created and cached.
 *
 * @returns The mongoose instance with an active connection
 * @throws Error if the connection fails (resets the cache for retry)
 */
export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
