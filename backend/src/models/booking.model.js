
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        // Reference to the user who created the booking.
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // Reference to the booked event.
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true,
            index: true
        },

        // Number of tickets purchased.
        tickets: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "Ticket quantity must be a whole number"
            }
        },

        // Preserve the ticket price at the time of booking.
        ticketPrice: {
            type: Number,
            required: true,
            min: 0
        },

        // Total booking amount at the time of purchase.
        totalPrice: {
            type: Number,
            required: true,
            min: 0
        },

        // Record when the booking was created.
        bookedAt: {
            type: Date,
            default: Date.now
        },

        // Track the booking lifecycle.
        status: {
            type: String,
            enum: ["confirmed", "cancelled"],
            default: "confirmed"
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Index frequently queried user bookings.
bookingSchema.index({
    user: 1,
    bookedAt: -1
});

module.exports = mongoose.model("Booking", bookingSchema);
