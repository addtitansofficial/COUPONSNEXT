// import mongoose from "mongoose";

// const MONGODB_URI = process.env.MONGODB_URI as string;

// if (!MONGODB_URI) {
//   throw new Error("Please define MONGODB_URI in .env.local");
// }

// type MongooseCache = {
//   conn: typeof mongoose | null;
//   promise: Promise<typeof mongoose> | null;
// };

// const globalWithMongoose = globalThis as typeof globalThis & {
//   mongooseCache?: MongooseCache;
// };

// const cached: MongooseCache =
//   globalWithMongoose.mongooseCache ?? {
//     conn: null,
//     promise: null,
//   };

//   globalWithMongoose.mongooseCache = cached;

// export async function connectDB() {
//   if (cached.conn) {
//     return cached.conn;
//   }

//   if (!cached.promise) {
//     cached.promise = mongoose.connect(MONGODB_URI);
//   }

//   try {
//     cached.conn = await cached.promise;
//     return cached.conn;
//   } catch (error) {
//     cached.promise = null;
//     throw error;
//   }
// }






// Docker Version , importing MongoURI lately when required through env coz docker do not provide it immediately



import mongoose from "mongoose";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cached: MongooseCache =
  globalWithMongoose.mongooseCache ?? {
    conn: null,
    promise: null,
  };

globalWithMongoose.mongooseCache = cached;

export async function connectDB() {
  // Return the existing connection if available.
  if (cached.conn) {
    return cached.conn;
  }

  // Read and validate the URI only when a connection is requested.
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    throw new Error("Please define MONGODB_URI environment variable.");
  }

  // Reuse an ongoing connection attempt.
  if (!cached.promise) {
    cached.promise = mongoose.connect(mongodbUri);
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
