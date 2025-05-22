const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');

let mongoServer;

/**
 * Ensure tmp directory exists for MongoDB Memory Server
 */
const ensureTmpDir = () => {
  const tmpDir = './tmp';
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }
  return tmpDir;
};

/**
 * Connect to the in-memory database.
 */
const connectDB = async () => {
  // Ensure tmp directory exists
  const tmpDir = ensureTmpDir();
  
  // Configure MongoMemoryServer to use our tmp directory
  mongoServer = await MongoMemoryServer.create({
    instance: {
      dbPath: path.resolve(tmpDir, 'mongodb-data')
    }
  });
  
  const uri = mongoServer.getUri();

  const mongooseOpts = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  };

  await mongoose.connect(uri, mongooseOpts);
};

/**
 * Drop database, close the connection and stop mongodb.
 */
const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
  
  if (mongoServer) {
    await mongoServer.stop();
  }
};

/**
 * Remove all the data for all db collections.
 */
const clearDatabase = async () => {
  const collections = mongoose.connection.collections;

  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany();
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  clearDatabase
}; 