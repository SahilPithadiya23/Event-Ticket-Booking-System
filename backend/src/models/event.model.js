const mongoose = require("mongoose");

// Mongoose schema owns persistence-level validation and database indexes.
const eventSchema = new mongoose.Schema({
    eventCode: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true,
        minlength: 3,
        maxlength: 30
    },
    name: { 
        type: String,
        required: true,
        trim: true, 
        maxlength: 120 
    },
    venue: { 
        type: String, 
        required: true, 
        trim: true, 
        maxlength: 150 
    },
    category: {
        type: String,
        required: true,
        enum: ["concert", "conference", "sports", "theatre"]
    },
    dateTime: { 
        type: Date, 
        required: true 
    },
    ticketPrice: { 
        type: Number,
        required: true, 
        min: 0 
    },
    totalSeats: { 
        type: Number, 
        required: true, 
        min: 1, 
        validate: Number.isInteger 
    },
    // This value is initialized by the service and is not accepted from clients.
    availableSeats: { 
        type: Number, 
        required: true, 
        min: 0, 
        validate: Number.isInteger 
    },
    isActive: { 
        type: Boolean, 
        default: true 
    }
}, { timestamps: true });

// Indexes improve common upcoming-event and filter queries.
eventSchema.index({ isActive: 1, dateTime: 1 });
eventSchema.index({ category: 1, venue: 1 });
eventSchema.index({ ticketPrice: 1 });

module.exports = mongoose.model("Event", eventSchema);
