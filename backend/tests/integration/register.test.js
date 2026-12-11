const User = require("../../src/models/user.model");

const {
    connectTestDatabase,
    clearTestDatabase,
    disconnectTestDatabase
} = require("../helpers/database.helper");

const { registerUser } = require("../helpers/auth.helper");

describe("Register Integration Tests", () => {

    // Start temporary MongoDB and ensure indexes are ready.
    beforeAll(async () => {
        await connectTestDatabase();
        await User.init();
    });

    // Clean database before every test.
    beforeEach(async () => {
        await clearTestDatabase();
    });

    // Close database after all tests.
    afterAll(async () => {
        await disconnectTestDatabase();
    });

    test("Should register user successfully", async () => {

        // Act: send registration request.
        const response = await registerUser();

        // Assert: verify successful registration.
        expect(response.statusCode).toBe(201);

        expect(response.body.success).toBe(true);

        expect(response.body.data.token).toBeDefined();

        expect(response.body.data.user.email_id)
            .toBe("sahil@gmail.com");

        expect(response.body.data.user.password).toBeUndefined();
    });

    test("Should reject duplicate email", async () => {

        // Arrange: register first user.
        await registerUser();

        // Act: register another user using the same email.
        const response = await registerUser({
            firstName: "Rahul",
            mobileNo: "9876543211"
        });

        // Assert: duplicate email should be rejected.
        expect(response.statusCode).toBe(409);

        expect(response.body.message)
            .toBe("Email already registered");
    });

    test("Should reject duplicate mobile number", async () => {

        // Arrange: register first user.
        await registerUser();

        // Act: use existing mobile with a different email.
        const response = await registerUser({
            email_id: "rahul@gmail.com"
        });

        // Assert: duplicate mobile should be rejected.
        expect(response.statusCode).toBe(409);
    });

    test("Should reject invalid mobile number", async () => {

        const response = await registerUser({
            mobileNo: "12345"
        });

        expect(response.statusCode).toBe(400);
    });

    test("Should reject invalid email", async () => {

        const response = await registerUser({
            email_id: "invalid-email"
        });

        expect(response.statusCode).toBe(400);
    });

    test("Should reject weak password", async () => {

        const response = await registerUser({
            password: "password"
        });

        expect(response.statusCode).toBe(400);
    });

    test("Should reject missing first name", async () => {

        const response = await registerUser({
            firstName: ""
        });

        expect(response.statusCode).toBe(400);
    });

    test("Should not allow user to set isActive", async () => {

        const response = await registerUser({
            isActive: false
        });

        expect(response.statusCode).toBe(201);

        expect(response.body.data.user.isActive).toBe(true);
    });

    test("Should store hashed password instead of plain password", async () => {

        await registerUser();

        // Read password explicitly for database verification.
        const savedUser = await User.findOne({
            email_id: "sahil@gmail.com"
        }).select("+password");

        expect(savedUser.password).not.toBe("Password@123");

        expect(savedUser.password).toMatch(/^\$2[aby]\$/);
    });
});