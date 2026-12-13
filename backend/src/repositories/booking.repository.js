
const Booking = require("../models/booking.model");

class BookingRepository {
    // Create a booking within the supplied transaction.
    async create(bookingData, session) {
        const [booking] = await Booking.create(
            [bookingData],
            { session }
        );

        return booking;
    }

    // Return bookings belonging only to the requested user.
    async findByUser(userId) {
        return Booking.find({ user: userId })
            .populate("event", "eventCode name venue dateTime ticketPrice")
            .sort({ bookedAt: -1 });
    }

    // Retrieve one booking within an optional transaction.
    async findById(bookingId, session = null) {
        let query = Booking.findById(bookingId);

        if (session) {
            query = query.session(session);
        }

        return query;
    }

    // Update only a confirmed booking.
    // This conditional update also protects against duplicate cancellation.
    async cancel(bookingId, session) {
        return Booking.findOneAndUpdate(
            {
                _id: bookingId,
                status: "confirmed"
            },
            {
                $set: {
                    status: "cancelled"
                }
            },
            {
                new: true,
                session,
                runValidators: true
            }
        );
    }
}

module.exports = BookingRepository;
