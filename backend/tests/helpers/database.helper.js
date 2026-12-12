const mongoose = require("mongoose");

// MongoDB is already connected by tests/setup.js.
// This function only verifies that the shared connection is ready.
const connectTestDatabase = async () => {
    if (mongoose.connection.readyState !== 1) {
        throw new Error(
            "Test MongoDB is not connected. Check tests/setup.js"
        );
    }

    return mongoose.connection;
};

// Clear data without closing the shared connection.
const clearTestDatabase = async () => {
    const collections = mongoose.connection.collections;

    for (const collection of Object.values(collections)) {
        await collection.deleteMany({});
    }
};

// Connection cleanup is handled only by tests/setup.js.
const disconnectTestDatabase = async () => {
    // Do not disconnect here.
    // Global Jest setup owns the connection lifecycle.
};

module.exports = {
    connectTestDatabase,
    clearTestDatabase,
    disconnectTestDatabase
};