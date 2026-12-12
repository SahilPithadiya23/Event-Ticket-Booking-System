
const mongoose = require("mongoose");
const Event = require("../../src/models/event.model");

// Create reusable event data for Booking tests.
const createTestEvent = async (overrides = {}) => {
    const defaultEvent = {
        eventCode: `EVT${Date.now()}${Math.floor(Math.random() * 1000)}`,
        name: "Test Concert",
        venue: "Ahmedabad Stadium",
        category: "concert",
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
        isActive: true
    };

    return Event.create({
        ...defaultEvent,
        ...overrides
    });
};

// Generate consistent authenticated user identities.
const createTestUser = (overrides = {}) => ({
    id: new mongoose.Types.ObjectId().toString(),
    role: "user",
    ...overrides
});

module.exports = {
    createTestEvent,
    createTestUser
};
