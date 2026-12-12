
const mongoose = require("mongoose");

const AppError = require("../utils/AppError");

class BookingService {
    constructor({
        bookingRepository,
        eventRepository,
        sessionFactory = () => mongoose.startSession()
    }) {
        // Inject dependencies rather than creating repositories here.
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.sessionFactory = sessionFactory;
    }

    // Validate positive whole-number quantities.
    validateQuantity(quantity, fieldName) {
        if (
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            throw new AppError(
                `${fieldName} must be a positive whole number`,
                400
            );
        }
    }

    // Create a new booking using a MongoDB transaction.
    async createBooking(eventId, userId, tickets) {
        this.validateQuantity(tickets, "Tickets");

        const session = await this.sessionFactory();

        try {
            let createdBooking;

            await session.withTransaction(async () => {
                // Verify that the requested event exists.
                const event = await this.eventRepository.findById(
                    eventId,
                    session
                );

                if (!event) {
                    throw new AppError("Event not found", 404);
                }

                // Prevent booking for past events.
                if (new Date(event.dateTime) <= new Date()) {
                    throw new AppError(
                        "Cannot book a past event",
                        400
                    );
                }

                // Prevent booking inactive events.
                if (event.isActive === false) {
                    throw new AppError(
                        "Event is not available",
                        400
                    );
                }

                // Check available seats before attempting reservation.
                if (event.availableSeats < tickets) {
                    throw new AppError(
                        "Not enough seats available",
                        400
                    );
                }

                // Atomically decrease available seats.
                const updatedEvent =
                    await this.eventRepository.reserveSeats(
                        eventId,
                        tickets,
                        session
                    );

                // A null result means seats changed or became unavailable.
                if (!updatedEvent) {
                    throw new AppError(
                        "Not enough seats available",
                        400
                    );
                }

                // Calculate the total using the original event price.
                const ticketPrice = event.ticketPrice;
                const totalPrice = ticketPrice * tickets;

                // Save booking in the same transaction.
                createdBooking =
                    await this.bookingRepository.create(
                        {
                            user: userId,
                            event: eventId,
                            tickets,
                            ticketPrice,
                            totalPrice,
                            bookedAt: new Date(),
                            status: "confirmed"
                        },
                        session
                    );
            });

            return createdBooking;
        } finally {
            // Always release the database session.
            await session.endSession();
        }
    }

    // Administrators can increase event seat availability.
    async addSeats(eventId, seats) {
        this.validateQuantity(seats, "Seats");

        const event = await this.eventRepository.findById(eventId);

        if (!event) {
            throw new AppError("Event not found", 404);
        }

        const updatedEvent = await this.eventRepository.addSeats(
            eventId,
            seats
        );

        if (!updatedEvent) {
            throw new AppError("Unable to update event seats", 400);
        }

        return updatedEvent;
    }

    // Retrieve bookings for the authenticated user.
    async getMyBookings(userId) {
        return this.bookingRepository.findByUser(userId);
    }

    // Cancel a booking and restore seats transactionally.
    async cancelBooking(bookingId, userId) {
        const session = await this.sessionFactory();

        try {
            let cancelledBooking;

            await session.withTransaction(async () => {
                const booking = await this.bookingRepository.findById(
                    bookingId,
                    session
                );

                if (!booking) {
                    throw new AppError("Booking not found", 404);
                }

                // Only the booking owner can cancel it.
                if (booking.user.toString() !== userId.toString()) {
                    throw new AppError(
                        "You cannot cancel this booking",
                        403
                    );
                }

                // Prevent duplicate cancellation.
                if (booking.status === "cancelled") {
                    throw new AppError(
                        "Booking already cancelled",
                        400
                    );
                }

                const event = await this.eventRepository.findById(
                    booking.event,
                    session
                );

                if (!event) {
                    throw new AppError("Event not found", 404);
                }

                // Cancellation is allowed only before the event begins.
                if (new Date(event.dateTime) <= new Date()) {
                    throw new AppError(
                        "Cancellation is not allowed after event starts",
                        400
                    );
                }

                // Update the booking only if it remains confirmed.
                cancelledBooking =
                    await this.bookingRepository.cancel(
                        bookingId,
                        session
                    );

                if (!cancelledBooking) {
                    throw new AppError(
                        "Booking already cancelled",
                        400
                    );
                }

                // Restore seats within the same transaction.
                const restoredEvent =
                    await this.eventRepository.restoreSeats(
                        booking.event,
                        booking.tickets,
                        session
                    );

                if (!restoredEvent) {
                    throw new AppError(
                        "Unable to restore event seats",
                        400
                    );
                }
            });

            return cancelledBooking;
        } finally {
            await session.endSession();
        }
    }
}

module.exports = BookingService;
