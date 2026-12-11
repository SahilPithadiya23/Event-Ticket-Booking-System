const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

// Store the temporary database instance.
let mongoServer = null;

// Start an in-memory MongoDB database.
const connectTestDatabase = async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri());

    console.log("Test database connected");
};

// Remove all documents without dropping database indexes.
const clearTestDatabase = async () => {
    const collections = mongoose.connection.collections;

    for (const collection of Object.values(collections)) {
        await collection.deleteMany({});
    }
};

// Close MongoDB connection and stop memory server.
const disconnectTestDatabase = async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongoServer) {
        await mongoServer.stop();
        mongoServer = null;
    }
};

module.exports = {
    connectTestDatabase,
    clearTestDatabase,
    disconnectTestDatabase
};