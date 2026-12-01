import "server-only";
import mongoose from "mongoose";

declare global {
  var mongooseCache:
    | {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
      }
    | undefined;
}

const cached = globalThis.mongooseCache ?? { conn: null, promise: null };

if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = cached;
}

export function getMongoConfigError(): string | null {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    return "MONGODB_URI is not configured. Add it to .env.local and Vercel Environment Variables.";
  }
  if (uri.includes("YOUR_CLUSTER")) {
    return "MONGODB_URI still contains the YOUR_CLUSTER placeholder. Replace it with your actual MongoDB Atlas cluster hostname.";
  }
  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    return "MONGODB_URI must start with mongodb:// or mongodb+srv:// (check for duplicate MONGODB_URI= prefix in .env.local).";
  }
  return null;
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const configError = getMongoConfigError();
  if (configError) {
    throw new Error(configError);
  }

  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI!.trim();

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
