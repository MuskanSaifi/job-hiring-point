import mongoose from "mongoose";
import "@/models";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  failedUntil: number;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
  failedUntil: 0,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

const DB_RETRY_COOLDOWN_MS = 30_000;
const DB_TIMEOUT_MS = 2_000;

function getMongoUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "Please define the MONGODB_URI environment variable inside .env.local"
    );
  }
  return uri;
}

function markDbFailed() {
  cached.failedUntil = Date.now() + DB_RETRY_COOLDOWN_MS;
  cached.promise = null;
}

export function isDbInCooldown() {
  return Date.now() < cached.failedUntil;
}

export async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (isDbInCooldown()) {
    throw new Error("Database temporarily unavailable");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(getMongoUri(), {
        bufferCommands: false,
        serverSelectionTimeoutMS: DB_TIMEOUT_MS,
        connectTimeoutMS: DB_TIMEOUT_MS,
        maxPoolSize: 10,
      })
      .then((conn) => {
        cached.conn = conn;
        cached.failedUntil = 0;
        return conn;
      })
      .catch((err) => {
        markDbFailed();
        throw err;
      });
  }

  return cached.promise;
}

/** Returns null instead of throwing when the database is unreachable. */
export async function tryConnectDB() {
  try {
    return await connectDB();
  } catch {
    return null;
  }
}
