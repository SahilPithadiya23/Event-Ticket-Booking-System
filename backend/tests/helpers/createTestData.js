const mongoose = require("mongoose");
const Event = require("../../src/models/event.model");
const Category = require("../../src/models/category.model");

// Create reusable event data for Booking tests.
const createTestEvent = async (overrides = {}) => {
    const {
        category: categoryName = "concert",
        ...eventOverrides
    } = overrides;

    let category = await Category.findOne({
        name: categoryName.trim().toLowerCase()
    });

    if (!category) {
        category = await Category.create({
            name: categoryName.trim().toLowerCase()
        });
    }

    const defaultEvent = {
        eventCode: `EVT${Date.now()}${Math.floor(Math.random() * 1000)}`,
        name: "Test Concert",
        venue: "Ahmedabad Stadium",
        category: category._id,
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
        isActive: true
    };

    return Event.create({
        ...defaultEvent,
        ...eventOverrides,
        category: category._id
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