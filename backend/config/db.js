import dns from 'node:dns';
import mongoose from 'mongoose';

let memoryServer = null;

async function startInMemoryMongo() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log(`[DB] Connected to dev MongoDB instance: ${uri}`);
  return { inMemory: true, uri };
}

export async function connectDB() {
  if (process.env.USE_IN_MEMORY_DB === 'true') {
    return startInMemoryMongo();
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mern_ecommerce';
  const isLocalUri = uri.includes('127.0.0.1') || uri.includes('localhost');
  const options = {
    serverSelectionTimeoutMS: isLocalUri && process.env.NODE_ENV !== 'production' ? 2500 : 12000,
  };

  try {
    await mongoose.connect(uri, options);
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return { inMemory: false, uri };
  } catch (err) {
    // Handle Windows/ISP local DNS resolvers that reject Node c-ares SRV lookups for mongodb+srv://
    if (uri.startsWith('mongodb+srv://') && (err.syscall === 'querySrv' || err.code === 'ECONNREFUSED')) {
      console.warn('[DB] Local DNS rejected SRV lookup — retrying MongoDB Atlas with public DNS...');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(uri, options);
      console.log(`[DB] Connected to MongoDB Atlas: ${mongoose.connection.host}/${mongoose.connection.name}`);
      return { inMemory: false, uri };
    }

    if (isLocalUri && process.env.NODE_ENV !== 'production') {
      console.warn(
        '[DB] Local MongoDB service not detected on port 27017 — starting automatic dev MongoDB instance...'
      );
      return startInMemoryMongo();
    }
    throw err;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
