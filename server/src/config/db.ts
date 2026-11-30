import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.ts';
import { logger } from '../utils/logger.ts';

let memoryServer: MongoMemoryServer | null = null;
let connectionPromise: Promise<typeof mongoose> | null = null;
let dbMode: 'external' | 'memory' | 'disconnected' = 'disconnected';

export async function connectDatabase(overrideUri?: string): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    let uri = overrideUri?.trim() || env.mongodbUri;

    if (!uri) {
      if (env.isProd) {
        throw new Error('MONGODB_URI environment variable is required in production.');
      }
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'oakhaven_medical',
        },
      });
      uri = memoryServer.getUri();
      dbMode = 'memory';
      logger.info('Connected to embedded MongoDB instance (development/test mode)');
    } else {
      dbMode = 'external';
      logger.info('Connecting to configured MongoDB URI');
    }

    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri, {
      autoIndex: true,
    });

    return conn;
  })();

  try {
    return await connectionPromise;
  } catch (error) {
    connectionPromise = null;
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  connectionPromise = null;
  dbMode = 'disconnected';
}

export function getDatabaseStatus(): {
  connected: boolean;
  readyState: number;
  mode: 'external' | 'memory' | 'disconnected';
} {
  return {
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    mode: mongoose.connection.readyState === 1 ? dbMode : 'disconnected',
  };
}
