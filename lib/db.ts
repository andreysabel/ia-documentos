import { MongoClient, Db } from 'mongodb';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined in environment variables');
}

if (!MONGODB_DB) {
  throw new Error('MONGODB_DB is not defined in environment variables');
}

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();

    const db = client.db(MONGODB_DB);

    // Verificar conexión
    await db.admin().ping();

    cachedClient = client;
    cachedDb = db;

    console.log('✓ Connected to MongoDB:', MONGODB_DB);
    return { client, db };
  } catch (error) {
    console.error('✗ MongoDB connection failed:', error);
    throw error;
  }
}

export function getDatabase(): Db {
  if (!cachedDb) {
    throw new Error('Database not connected. Call connectToDatabase() first');
  }
  return cachedDb;
}

export function getClient(): MongoClient {
  if (!cachedClient) {
    throw new Error('Client not connected. Call connectToDatabase() first');
  }
  return cachedClient;
}

export async function closeDatabase(): Promise<void> {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
    console.log('✓ MongoDB connection closed');
  }
}
