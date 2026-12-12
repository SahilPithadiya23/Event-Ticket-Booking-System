
const request = require("supertest");
const mongoose = require("mongoose");

// Mock authentication while testing the actual API and database.
jest.mock("../../src/middlewares/auth.middleware", () => {
    return (req, res, next) => {
        const userId = req.headers["x-user-id"] || "test-user";
        const role = req.headers["x-role"] || "user";

        req.user = {
            id: userId,
            _id: userId,
            role,
            isActive: true
        };

        next();
    };
});

const app = require("../../src/app");
const Event = require("../../src/models/event.model");
const Booking = require("../../src/models/booking.model");

const {
    createTestEvent,
    createTestUser
} = require("../helpers/createTestData");

describe("Booking API Integration Tests", () => {
    let user;
    let admin;
    let event;

    beforeEach(async () => {
        user = createTestUser();
        admin = createTestUser({ role: "admin" });

        event = await createTestEvent();
    });

    describe("POST /api/events/:id/book", () => {
        test("should book tickets and decrease available seats", async () => {
            const response = await request(app)
                .post(`/api/events/${event._id}/book`)
                .set("x-user-id", user.id)
                .send({ tickets: 2 });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.tickets).toBe(2);
            expect(response.body.data.totalPrice).toBe(1000);

            const updatedEvent = await Event.findById(event._id);

            expect(updatedEvent.availableSeats).toBe(98);
        });

        test("should reject zero tickets", async () => {
            const response = await request(app)
                .post(`/api/events/${event._id}/book`)
                .set("x-user-id", user.id)
                .send({ tickets: 0 });

            expect(response.status).toBe(400);
        });

        test("should reject booking beyond available seats", async () => {
            const response = await request(app)
                .post(`/api/events/${event._id}/book`)
                .set("x-user-id", user.id)
                .send({ tickets: 101 });

            expect(response.status).toBe(400);

            const updatedEvent = await Event.findById(event._id);
            expect(updatedEvent.availableSeats).toBe(100);
        });

        test("should reject past event booking", async () => {
            await Event.findByIdAndUpdate(event._id, {
                dateTime: new Date(Date.now() - 86400000)
            });

            const response = await request(app)
                .post(`/api/events/${event._id}/book`)
                .set("x-user-id", user.id)
                .send({ tickets: 2 });

            expect(response.status).toBe(400);
        });

        test("should reject invalid event ID", async () => {
            const response = await request(app)
                .post("/api/events/invalid-id/book")
                .set("x-user-id", user.id)
                .send({ tickets: 2 });

            expect(response.status).toBe(400);
        });
    });

    describe("POST /api/events/:id/add-seats", () => {
        test("admin should successfully add seats", async () => {
            const response = await request(app)
                .post(`/api/events/${event._id}/add-seats`)
                .set("x-user-id", admin.id)
                .set("x-role", "admin")
                .send({ seats: 50 });

            expect(response.status).toBe(200);
            expect(response.body.data.availableSeats).toBe(150);
        });

        test("normal user should not add seats", async () => {
            const response = await request(app)
                .post(`/api/events/${event._id}/add-seats`)
                .set("x-user-id", user.id)
                .send({ seats: 50 });

            expect(response.status).toBe(403);
        });
    });

    describe("GET /api/bookings/me", () => {
        test("should return only current user's bookings", async () => {
            await Booking.create({
                user: new mongoose.Types.ObjectId(user.id),
                event: event._id,
                tickets: 2,
                ticketPrice: 500,
                totalPrice: 1000,
                status: "confirmed"
            });

            const response = await request(app)
                .get("/api/bookings/me")
                .set("x-user-id", user.id);

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(1);
        });
    });

    describe("POST /api/bookings/:id/cancel", () => {
        test("should cancel booking and restore seats", async () => {
            const booking = await Booking.create({
                user: new mongoose.Types.ObjectId(user.id),
                event: event._id,
                tickets: 2,
                ticketPrice: 500,
                totalPrice: 1000,
                status: "confirmed"
            });

            // Simulate seats already reserved by this booking.
            await Event.findByIdAndUpdate(event._id, {
                $inc: { availableSeats: -2 }
            });

            const response = await request(app)
                .post(`/api/bookings/${booking._id}/cancel`)
                .set("x-user-id", user.id);

            expect(response.status).toBe(200);
            expect(response.body.data.status).toBe("cancelled");

            const updatedEvent = await Event.findById(event._id);
            expect(updatedEvent.availableSeats).toBe(100);
        });

        test("should reject cancellation by another user", async () => {
            const booking = await Booking.create({
                user: new mongoose.Types.ObjectId(user.id),
                event: event._id,
                tickets: 2,
                ticketPrice: 500,
                totalPrice: 1000,
                status: "confirmed"
            });

            const response = await request(app)
                .post(`/api/bookings/${booking._id}/cancel`)
                .set("x-user-id", admin.id);

            expect(response.status).toBe(403);
        });

        test("should reject duplicate cancellation", async () => {
            const booking = await Booking.create({
                user: new mongoose.Types.ObjectId(user.id),
                event: event._id,
                tickets: 2,
                ticketPrice: 500,
                totalPrice: 1000,
                status: "cancelled"
            });

            const response = await request(app)
                .post(`/api/bookings/${booking._id}/cancel`)
                .set("x-user-id", user.id);

            expect(response.status).toBe(400);
        });
    });
});
