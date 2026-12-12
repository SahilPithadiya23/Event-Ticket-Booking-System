
class BookingController {
    constructor(bookingService) {
        // Inject the service to keep HTTP handling separate from business logic.
        this.bookingService = bookingService;
    }

    // POST /api/events/:id/book
    bookTickets = async (req, res, next) => {
        try {
            const userId = req.user.id || req.user._id;

            const booking = await this.bookingService.createBooking(
                req.params.id,
                userId,
                req.body.tickets
            );

            return res.status(201).json({
                success: true,
                message: "Tickets booked successfully",
                data: booking
            });
        } catch (error) {
            next(error);
        }
    };

    // POST /api/events/:id/add-seats
    addSeats = async (req, res, next) => {
        try {
            const event = await this.bookingService.addSeats(
                req.params.id,
                req.body.seats
            );

            return res.status(200).json({
                success: true,
                message: "Seats added successfully",
                data: event
            });
        } catch (error) {
            next(error);
        }
    };

    // GET /api/bookings/me
    getMyBookings = async (req, res, next) => {
        try {
            const userId = req.user.id || req.user._id;

            const bookings = await this.bookingService.getMyBookings(
                userId
            );

            return res.status(200).json({
                success: true,
                count: bookings.length,
                data: bookings
            });
        } catch (error) {
            next(error);
        }
    };

    // POST /api/bookings/:id/cancel
    cancelBooking = async (req, res, next) => {
        try {
            const userId = req.user.id || req.user._id;

            const booking = await this.bookingService.cancelBooking(
                req.params.id,
                userId
            );

            return res.status(200).json({
                success: true,
                message: "Booking cancelled successfully",
                data: booking
            });
        } catch (error) {
            next(error);
        }
    };
}

module.exports = BookingController;
