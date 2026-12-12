
const express = require("express");

const BookingRepository = require("../repositories/booking.repository");
const EventRepository = require("../repositories/event.repository");

const BookingService = require("../services/booking.service");
const BookingController = require("../controllers/booking.controller");

const authenticate = require("../middlewares/auth.middleware");
const authorizeAdmin = require("../middlewares/authorizeAdmin");

const router = express.Router();

// Initialize repositories.
const bookingRepository = new BookingRepository();
const Event = require("../models/event.model");
const eventRepository = new EventRepository(Event);

// Initialize service and controller.
const bookingService = new BookingService({
    bookingRepository,
    eventRepository
});

const bookingController = new BookingController(bookingService);

// Book tickets.
router.post(
    "/events/:id/book",
    authenticate,
    bookingController.bookTickets
);

// Add seats (admin only).
router.post(
    "/events/:id/add-seats",
    authenticate,
    authorizeAdmin,
    bookingController.addSeats
);

// Get current user's bookings.
router.get(
    "/bookings/me",
    authenticate,
    bookingController.getMyBookings
);

// Cancel booking.
router.post(
    "/bookings/:id/cancel",
    authenticate,
    bookingController.cancelBooking
);

module.exports = router;
