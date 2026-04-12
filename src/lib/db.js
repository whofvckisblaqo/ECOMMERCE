import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing from .env.local");
}

let clientPromise;

if (!global._mongoClientPromise) {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
  });
  global._mongoClientPromise = client.connect()
    .then((c) => {
      console.log("✅ MongoDB connected successfully!");
      return c;
    })
    .catch((err) => {
      console.error("❌ MongoDB connection FAILED:", err.message);
      global._mongoClientPromise = null;
      throw err;
    });
}

clientPromise = global._mongoClientPromise;

export async function getDB() {
  const client = await clientPromise;
  return client.db("blaqotechstore");
}

export default clientPromise;