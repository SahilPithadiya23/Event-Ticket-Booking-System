
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../src/app");
const Event = require("../../src/models/event.model");
const Category = require("../../src/models/category.model");
const User = require("../../src/models/user.model");
const tokenGenerator = require("../../src/utils/tokenGenerator");

describe("Category Integration Tests", () => {
    let adminToken;

    beforeEach(async () => {
        await Event.deleteMany({});
        await Category.deleteMany({});
        await User.deleteMany({});

        const admin = await User.create({
            firstName: "Admin",
            lastName: "Test",
            email_id: "admin@test.com",
            mobileNo: "9876543210",
            password: "Admin@123",
            role: "admin",
            isActive: true
        });

        adminToken = tokenGenerator.generate(admin);
    });

    describe("POST /api/categories", () => {
        it("should create a category", async () => {
            const response = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ name: "concert" });

            expect(response.statusCode).toBe(201);
            expect(response.body.data.name).toBe("concert");
        });

        it("should reject duplicate category", async () => {
            await Category.create({ name: "concert" });

            const response = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ name: "concert" });

            expect(response.statusCode).toBe(409);
        });

        it("should reject invalid category data", async () => {
            const response = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ name: "" });

            expect(response.statusCode).toBe(400);
        });

        it("should reject unauthenticated request", async () => {
            const response = await request(app)
                .post("/api/categories")
                .send({ name: "concert" });

            expect(response.statusCode).toBe(401);
        });
    });

    describe("GET /api/categories", () => {
        it("should get all categories", async () => {
            await Category.create([
                { name: "concert" },
                { name: "sports" }
            ]);

            const response = await request(app)
                .get("/api/categories")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.data).toHaveLength(2);
        });

        it("should get category by ID", async () => {
            const category = await Category.create({
                name: "concert"
            });

            const response = await request(app)
                .get(`/api/categories/${category._id}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.data.name).toBe("concert");
        });

        it("should return 404 for nonexistent category", async () => {
            const id = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`/api/categories/${id}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(404);
        });

        it("should return 400 for invalid category ID", async () => {
            const response = await request(app)
                .get("/api/categories/invalid-id")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(400);
        });
    });

    describe("PUT /api/categories/:id", () => {
        it("should update a category", async () => {
            const category = await Category.create({
                name: "concert"
            });

            const response = await request(app)
                .put(`/api/categories/${category._id}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ name: "music" });

            expect(response.statusCode).toBe(200);
            expect(response.body.data.name).toBe("music");
        });

        it("should reject duplicate category update", async () => {
            await Category.create({ name: "concert" });

            const category = await Category.create({
                name: "sports"
            });

            const response = await request(app)
                .put(`/api/categories/${category._id}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ name: "concert" });

            expect(response.statusCode).toBe(409);
        });

        it("should reject empty update", async () => {
            const category = await Category.create({
                name: "concert"
            });

            const response = await request(app)
                .put(`/api/categories/${category._id}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({});

            expect(response.statusCode).toBe(400);
        });
    });

    describe("DELETE /api/categories/:id", () => {
        it("should delete an unused category", async () => {
            const category = await Category.create({
                name: "concert"
            });

            const response = await request(app)
                .delete(`/api/categories/${category._id}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(200);
        });

        it("should prevent deleting a category that is in use", async () => {
            const category = await Category.create({
                name: "concert"
            });

            await Event.create({
                eventCode: "EVT-101",
                name: "Test Concert",
                venue: "Ahmedabad Stadium",
                category: category._id,
                dateTime: new Date(Date.now() + 86400000),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100,
                isActive: true
            });

            const response = await request(app)
                .delete(`/api/categories/${category._id}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(409);
        });
    });

    describe("Event Category Integration", () => {
        const validEvent = (eventCode, category = "concert") => ({
            eventCode,
            name: "Music Concert",
            venue: "Ahmedabad Stadium",
            category,
            dateTime: new Date(Date.now() + 86400000).toISOString(),
            ticketPrice: 500,
            totalSeats: 100
        });

        it("should create an event using category name and store category ObjectId", async () => {
            await Category.create({ name: "concert" });

            const response = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(validEvent("EVT-201"));

            expect(response.statusCode).toBe(201);

            const event = await Event.findOne({
                eventCode: "EVT-201"
            });

            expect(event).not.toBeNull();
            expect(event.category).toBeInstanceOf(mongoose.Types.ObjectId);
        });

        it("should reject nonexistent category name", async () => {
            const response = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(validEvent("EVT-202", "nonexistent"));

            expect(response.statusCode).toBe(404);
        });

        it("should return populated category details with events", async () => {
            const category = await Category.create({
                name: "concert"
            });

            await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(validEvent("EVT-203"));

            const response = await request(app)
                .get("/api/events")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(200);

            const event = await Event.findOne({
                eventCode: "EVT-203"
            }).populate("category");

            expect(event.category.name).toBe("concert");
            expect(event.category._id.toString()).toBe(
                category._id.toString()
            );
        });
    });
});
