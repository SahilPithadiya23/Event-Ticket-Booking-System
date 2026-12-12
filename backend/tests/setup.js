const mongoose = require("mongoose");
const { MongoMemoryReplSet } = require("mongodb-memory-server");

let mongoServer;

// Start ONE in-memory replica-set database for all test files.
beforeAll(async () => {
    mongoServer = await MongoMemoryReplSet.create({
        replSet: {
            count: 1,
            storageEngine: "wiredTiger"
        }
    });

    await mongoose.connect(mongoServer.getUri());

    // Initialize indexes after test files have loaded their models.
    await Promise.all(
        Object.values(mongoose.models).map(model => model.init())
    );

    console.log("Test MongoDB connected");
});

// Clear data after every test, but keep indexes.
afterEach(async () => {
    const collections = mongoose.connection.collections;

    for (const collection of Object.values(collections)) {
        await collection.deleteMany({});
    }
});

// Disconnect and stop the single test database.
afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongoServer) {
        await mongoServer.stop();
        mongoServer = null;
    }
});