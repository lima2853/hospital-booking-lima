import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";
let memoryServer = null;
let connectionPromise = null;
let dbMode = "disconnected";
async function connectDatabase(overrideUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }
  if (connectionPromise) {
    return connectionPromise;
  }
  connectionPromise = (async () => {
    let uri = overrideUri?.trim() || env.mongodbUri;
    if (!uri) {
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: "teranga_hospital"
        }
      });
      uri = memoryServer.getUri();
      dbMode = "memory";
      logger.info(
        env.isProd ? "MONGODB_URI not set \u2014 running with embedded MongoDB instance" : "Connected to embedded MongoDB instance (development/test mode)"
      );
    } else {
      dbMode = "external";
      logger.info("Connecting to configured MongoDB URI");
    }
    mongoose.set("strictQuery", true);
    const conn = await mongoose.connect(uri, {
      autoIndex: true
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
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  connectionPromise = null;
  dbMode = "disconnected";
}
function getDatabaseStatus() {
  return {
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    mode: mongoose.connection.readyState === 1 ? dbMode : "disconnected"
  };
}
export {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus
};
