
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

// Mock only authentication so we can independently test Events module authorization.
// The existing JWT authentication should have its own tests.
jest.mock("../../src/middlewares/auth.middleware", () => {
    return (req, res, next) => {
        const role = req.headers["x-test-role"];

        // Requests without a test role are treated as unauthenticated.
        if (!role) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        // Simulate the user object normally populated by JWT middleware.
        req.user = {
            id: "test-user-id",
            role
        };

        next();
    };
});

// Import app only after defining the authentication mock.
const app = require("../../src/app");
const Event = require("../../src/models/event.model");

describe("Event Integration Tests", () => {
    let mongoServer;

    // Generate a future date for event creation.
    const getFutureDate = (days = 30) => {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toISOString();
    };

    // Common valid event data used by multiple test cases.
    const validEvent = (overrides = {}) => ({
        eventCode: "EVT-101",
        name: "Music Festival",
        venue: "Ahmedabad Arena",
        category: "concert",
        dateTime: getFutureDate(),
        ticketPrice: 500,
        totalSeats: 200,
        ...overrides
    });

    // Helper to send requests as an admin.
    const adminRequest = () => ({
        "x-test-role": "admin"
    });

    // Helper to send requests as a normal user.
    const userRequest = () => ({
        "x-test-role": "user"
    });

    // Helper to create an event through the actual HTTP API.
    const createEvent = async (overrides = {}) => {
        return request(app)
            .post("/api/events")
            .set(adminRequest())
            .send(validEvent(overrides));
    };

    beforeAll(async () => {
        // Start an isolated in-memory MongoDB instance.
        mongoServer = await MongoMemoryServer.create();

        const mongoUri = mongoServer.getUri();

        // Connect Mongoose to the test database.
        await mongoose.connect(mongoUri);

        // Ensure the unique eventCode index exists before duplicate tests.
        await Event.init();
    });

    beforeEach(async () => {
        // Start every test with an empty event collection.
        await Event.deleteMany({});
    });

    afterAll(async () => {
        // Close database connection and stop MongoDB Memory Server.
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();

        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    // ==========================================
    // CREATE EVENT TESTS
    // ==========================================

    describe("POST /api/events - Create Event", () => {

        test("should allow admin to create an event", async () => {
            const response = await createEvent();

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.eventCode).toBe("EVT-101");
            expect(response.body.data.name).toBe("Music Festival");
            expect(response.body.data.totalSeats).toBe(200);
            expect(response.body.data.availableSeats).toBe(200);

            // Verify that the event was actually saved in MongoDB.
            const savedEvent = await Event.findOne({
                eventCode: "EVT-101"
            });

            expect(savedEvent).not.toBeNull();
        });

        test("should automatically convert event code to uppercase", async () => {
            const response = await createEvent({
                eventCode: "evt-102"
            });

            expect(response.status).toBe(201);
            expect(response.body.data.eventCode).toBe("EVT-102");
        });

        test("should reject duplicate event code", async () => {
            await createEvent();

            const response = await createEvent({
                eventCode: "EVT-101",
                name: "Another Festival"
            });

            expect(response.status).toBe(409);
            expect(response.body.success).toBe(false);
        });

        test("should reject empty event name", async () => {
            const response = await createEvent({
                name: ""
            });

            expect(response.status).toBe(400);
        });

        test("should reject invalid category", async () => {
            const response = await createEvent({
                category: "birthday"
            });

            expect(response.status).toBe(400);
        });

        test("should reject past event date", async () => {
            const response = await createEvent({
                dateTime: "2020-01-01T10:00:00.000Z"
            });

            expect(response.status).toBe(400);
        });

        test("should reject negative ticket price", async () => {
            const response = await createEvent({
                ticketPrice: -100
            });

            expect(response.status).toBe(400);
        });

        test("should reject decimal seat count", async () => {
            const response = await createEvent({
                totalSeats: 10.5
            });

            expect(response.status).toBe(400);
        });

        test("should reject zero seats", async () => {
            const response = await createEvent({
                totalSeats: 0
            });

            expect(response.status).toBe(400);
        });

        test("should reject normal user creating an event", async () => {
            const response = await request(app)
                .post("/api/events")
                .set(userRequest())
                .send(validEvent());

            expect(response.status).toBe(403);
        });

        test("should reject unauthenticated event creation", async () => {
            const response = await request(app)
                .post("/api/events")
                .send(validEvent());

            expect(response.status).toBe(401);
        });

    });

    // ==========================================
    // UPDATE EVENT TESTS
    // ==========================================

    describe("PUT /api/events/:id - Update Event", () => {

        test("should allow admin to update event details", async () => {
            const created = await createEvent();

            const eventId = created.body.data._id;

            const response = await request(app)
                .put(`/api/events/${eventId}`)
                .set(adminRequest())
                .send({
                    name: "Updated Music Festival",
                    ticketPrice: 700,
                    venue: "New Ahmedabad Arena"
                });

            expect(response.status).toBe(200);
            expect(response.body.data.name)
                .toBe("Updated Music Festival");
            expect(response.body.data.ticketPrice).toBe(700);
            expect(response.body.data.venue)
                .toBe("New Ahmedabad Arena");
        });

        test("should reject update with duplicate event code", async () => {
            const first = await createEvent({
                eventCode: "EVT-201"
            });

            await createEvent({
                eventCode: "EVT-202"
            });

            const response = await request(app)
                .put(`/api/events/${first.body.data._id}`)
                .set(adminRequest())
                .send({
                    eventCode: "EVT-202"
                });

            expect(response.status).toBe(409);
        });

        test("should return 404 for nonexistent event", async () => {
            const fakeId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .put(`/api/events/${fakeId}`)
                .set(adminRequest())
                .send({
                    name: "Updated Event"
                });

            expect(response.status).toBe(404);
        });

        test("should not allow normal user to update event", async () => {
            const created = await createEvent();

            const response = await request(app)
                .put(`/api/events/${created.body.data._id}`)
                .set(userRequest())
                .send({
                    name: "Unauthorized Update"
                });

            expect(response.status).toBe(403);
        });

        test("should not allow direct modification of available seats", async () => {
            const created = await createEvent();

            const response = await request(app)
                .put(`/api/events/${created.body.data._id}`)
                .set(adminRequest())
                .send({
                    availableSeats: 999
                });

            expect(response.status).toBe(400);

            const savedEvent = await Event.findById(
                created.body.data._id
            );

            expect(savedEvent.availableSeats).toBe(200);
        });

    });

    // ==========================================
    // DELETE EVENT TESTS
    // ==========================================

    describe("DELETE /api/events/:id - Delete Event", () => {

        test("should allow admin to delete event", async () => {
            const created = await createEvent();

            const eventId = created.body.data._id;

            const response = await request(app)
                .delete(`/api/events/${eventId}`)
                .set(adminRequest());

            expect(response.status).toBe(200);

            const deletedEvent = await Event.findById(eventId);

            expect(deletedEvent).toBeNull();
        });

        test("should return 404 when deleting nonexistent event", async () => {
            const fakeId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .delete(`/api/events/${fakeId}`)
                .set(adminRequest());

            expect(response.status).toBe(404);
        });

        test("should not allow normal user to delete event", async () => {
            const created = await createEvent();

            const response = await request(app)
                .delete(`/api/events/${created.body.data._id}`)
                .set(userRequest());

            expect(response.status).toBe(403);
        });

    });

    // ==========================================
    // VIEW AND SEARCH EVENT TESTS
    // ==========================================

    describe("GET /api/events - View and Search Events", () => {

        test("should return all upcoming events", async () => {
            await createEvent({
                eventCode: "EVT-301",
                name: "Music Festival"
            });

            await createEvent({
                eventCode: "EVT-302",
                name: "Tech Conference",
                category: "conference"
            });

            const response = await request(app)
                .get("/api/events")
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(2);
        });

        test("should search event by name", async () => {
            await createEvent({
                eventCode: "EVT-303",
                name: "Rock Music Festival"
            });

            await createEvent({
                eventCode: "EVT-304",
                name: "Tech Conference",
                category: "conference"
            });

            const response = await request(app)
                .get("/api/events?name=Rock")
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(1);
            expect(response.body.events[0].name)
                .toBe("Rock Music Festival");
        });

        test("should filter events by category", async () => {
            await createEvent({
                eventCode: "EVT-305",
                category: "concert"
            });

            await createEvent({
                eventCode: "EVT-306",
                category: "sports"
            });

            const response = await request(app)
                .get("/api/events?category=concert")
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(1);
            expect(response.body.events[0].category).toBe("concert");
        });

        test("should search events by venue", async () => {
            await createEvent({
                eventCode: "EVT-307",
                venue: "Ahmedabad Stadium"
            });

            await createEvent({
                eventCode: "EVT-308",
                venue: "Surat Arena"
            });

            const response = await request(app)
                .get("/api/events?venue=Ahmedabad")
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(1);
        });

        test("should filter events by date range", async () => {
            await createEvent({
                eventCode: "EVT-309",
                dateTime: "2030-05-15T10:00:00.000Z"
            });

            await createEvent({
                eventCode: "EVT-310",
                dateTime: "2030-06-15T10:00:00.000Z"
            });

            const response = await request(app)
                .get(
                    "/api/events?startDate=2030-05-01&endDate=2030-05-31"
                )
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(1);
            expect(response.body.events[0].eventCode).toBe("EVT-309");
        });

        test("should filter events by ticket price range", async () => {
            await createEvent({
                eventCode: "EVT-311",
                ticketPrice: 500
            });

            await createEvent({
                eventCode: "EVT-312",
                ticketPrice: 2000
            });

            const response = await request(app)
                .get("/api/events?minPrice=100&maxPrice=1000")
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(1);
            expect(response.body.events[0].ticketPrice).toBe(500);
        });

        test("should support multiple filters together", async () => {
            await createEvent({
                eventCode: "EVT-313",
                name: "Rock Festival",
                category: "concert",
                venue: "Ahmedabad Arena",
                ticketPrice: 500
            });

            await createEvent({
                eventCode: "EVT-314",
                name: "Rock Sports",
                category: "sports",
                venue: "Ahmedabad Arena",
                ticketPrice: 500
            });

            const response = await request(app)
                .get(
                    "/api/events?name=Rock&category=concert&venue=Ahmedabad&minPrice=100&maxPrice=1000"
                )
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(1);
            expect(response.body.events[0].eventCode).toBe("EVT-313");
        });

        test("should return pagination information", async () => {
            await createEvent({ eventCode: "EVT-315" });
            await createEvent({ eventCode: "EVT-316" });
            await createEvent({ eventCode: "EVT-317" });

            const response = await request(app)
                .get("/api/events?page=1&limit=2")
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(2);
            expect(response.body.pagination).toEqual({
                page: 1,
                limit: 2,
                total: 3,
                pages: 2
            });
        });

        test("should not return past events", async () => {
            // Insert directly because the API correctly rejects past events.
           await Event.create({
    ...validEvent({
        eventCode: "EVT-318",
        dateTime: "2020-01-01T10:00:00.000Z"
    }),
    availableSeats: 200
});

            await createEvent({
                eventCode: "EVT-319"
            });

            const response = await request(app)
                .get("/api/events")
                .set(userRequest());

            expect(response.status).toBe(200);
            expect(response.body.events).toHaveLength(1);
            expect(response.body.events[0].eventCode).toBe("EVT-319");
        });

    });

});
