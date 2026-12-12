
const BookingService = require("../../src/services/booking.service");
const AppError = require("../../src/utils/AppError");

describe("BookingService Unit Tests", () => {
    let bookingRepository;
    let eventRepository;
    let bookingService;

    const userId = "user123";
    const eventId = "event123";
    const bookingId = "booking123";

    const validEvent = {
        _id: eventId,
        ticketPrice: 500,
        availableSeats: 100,
        dateTime: new Date(Date.now() + 86400000),
        isActive: true
    };

    beforeEach(() => {
        // Mock repositories to isolate service business logic.
        bookingRepository = {
            create: jest.fn(),
            findByUser: jest.fn(),
            findById: jest.fn(),
            cancel: jest.fn()
        };

        eventRepository = {
            findById: jest.fn(),
            reserveSeats: jest.fn(),
            addSeats: jest.fn(),
            restoreSeats: jest.fn()
        };

        // Execute transaction callbacks immediately in unit tests.
        const sessionFactory = jest.fn().mockResolvedValue({
            withTransaction: async callback => callback(),
            endSession: jest.fn().mockResolvedValue(undefined)
        });

        bookingService = new BookingService({
            bookingRepository,
            eventRepository,
            sessionFactory
        });
    });

    describe("createBooking()", () => {
        test("should create booking successfully", async () => {
            eventRepository.findById.mockResolvedValue(validEvent);
            eventRepository.reserveSeats.mockResolvedValue({
                ...validEvent,
                availableSeats: 98
            });

            bookingRepository.create.mockResolvedValue({
                user: userId,
                event: eventId,
                tickets: 2,
                ticketPrice: 500,
                totalPrice: 1000,
                status: "confirmed"
            });

            const result = await bookingService.createBooking(
                eventId,
                userId,
                2
            );

            expect(result.totalPrice).toBe(1000);
            expect(result.tickets).toBe(2);

            expect(eventRepository.reserveSeats)
                .toHaveBeenCalledWith(eventId, 2, expect.anything());

            expect(bookingRepository.create).toHaveBeenCalled();
        });

        test("should reject zero tickets", async () => {
            await expect(
                bookingService.createBooking(eventId, userId, 0)
            ).rejects.toThrow(AppError);
        });

        test("should reject decimal ticket quantity", async () => {
            await expect(
                bookingService.createBooking(eventId, userId, 2.5)
            ).rejects.toThrow(AppError);
        });

        test("should reject booking for missing event", async () => {
            eventRepository.findById.mockResolvedValue(null);

            await expect(
                bookingService.createBooking(eventId, userId, 2)
            ).rejects.toThrow("Event not found");
        });

        test("should reject past events", async () => {
            eventRepository.findById.mockResolvedValue({
                ...validEvent,
                dateTime: new Date(Date.now() - 86400000)
            });

            await expect(
                bookingService.createBooking(eventId, userId, 2)
            ).rejects.toThrow("Cannot book a past event");
        });

        test("should reject inactive events", async () => {
            eventRepository.findById.mockResolvedValue({
                ...validEvent,
                isActive: false
            });

            await expect(
                bookingService.createBooking(eventId, userId, 2)
            ).rejects.toThrow("Event is not available");
        });

        test("should reject insufficient seats", async () => {
            eventRepository.findById.mockResolvedValue({
                ...validEvent,
                availableSeats: 1
            });

            await expect(
                bookingService.createBooking(eventId, userId, 2)
            ).rejects.toThrow("Not enough seats available");
        });
    });

    describe("addSeats()", () => {
        test("should add seats successfully", async () => {
            eventRepository.findById.mockResolvedValue(validEvent);

            eventRepository.addSeats.mockResolvedValue({
                ...validEvent,
                availableSeats: 150
            });

            const result = await bookingService.addSeats(eventId, 50);

            expect(result.availableSeats).toBe(150);
            expect(eventRepository.addSeats)
                .toHaveBeenCalledWith(eventId, 50);
        });

        test("should reject invalid seat quantity", async () => {
            await expect(
                bookingService.addSeats(eventId, 0)
            ).rejects.toThrow(AppError);
        });
    });

    describe("getMyBookings()", () => {
        test("should return bookings belonging to user", async () => {
            bookingRepository.findByUser.mockResolvedValue([
                { user: userId, tickets: 2 }
            ]);

            const result = await bookingService.getMyBookings(userId);

            expect(result).toHaveLength(1);
            expect(bookingRepository.findByUser)
                .toHaveBeenCalledWith(userId);
        });
    });

    describe("cancelBooking()", () => {
        test("should cancel booking successfully", async () => {
            const booking = {
                _id: bookingId,
                user: userId,
                event: eventId,
                tickets: 2,
                status: "confirmed"
            };

            bookingRepository.findById.mockResolvedValue(booking);

            eventRepository.findById.mockResolvedValue(validEvent);

            bookingRepository.cancel.mockResolvedValue({
                ...booking,
                status: "cancelled"
            });

            eventRepository.restoreSeats.mockResolvedValue(validEvent);

            const result = await bookingService.cancelBooking(
                bookingId,
                userId
            );

            expect(result.status).toBe("cancelled");

            expect(eventRepository.restoreSeats)
                .toHaveBeenCalledWith(eventId, 2, expect.anything());
        });

        test("should reject booking owned by another user", async () => {
            bookingRepository.findById.mockResolvedValue({
                _id: bookingId,
                user: "anotherUser",
                event: eventId,
                tickets: 2,
                status: "confirmed"
            });

            await expect(
                bookingService.cancelBooking(bookingId, userId)
            ).rejects.toThrow("You cannot cancel this booking");
        });

        test("should reject duplicate cancellation", async () => {
            bookingRepository.findById.mockResolvedValue({
                _id: bookingId,
                user: userId,
                event: eventId,
                tickets: 2,
                status: "cancelled"
            });

            await expect(
                bookingService.cancelBooking(bookingId, userId)
            ).rejects.toThrow("Booking already cancelled");
        });

        test("should reject cancellation after event starts", async () => {
            bookingRepository.findById.mockResolvedValue({
                _id: bookingId,
                user: userId,
                event: eventId,
                tickets: 2,
                status: "confirmed"
            });

            eventRepository.findById.mockResolvedValue({
                ...validEvent,
                dateTime: new Date(Date.now() - 1000)
            });

            await expect(
                bookingService.cancelBooking(bookingId, userId)
            ).rejects.toThrow("Cancellation is not allowed after event starts");
        });
    });
});
