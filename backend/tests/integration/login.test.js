const User = require("../../src/models/user.model");

const {
    connectTestDatabase,
    clearTestDatabase,
    disconnectTestDatabase
} = require("../helpers/database.helper");

const {
    registerUser,
    loginUser
} = require("../helpers/auth.helper");

const api = require("../helpers/testServer.helper");

describe("Login Integration Tests", () => {

    // Connect temporary database before running tests.
    beforeAll(async () => {
        await connectTestDatabase();
        await User.init();
    });

    // Clear previous test data.
    beforeEach(async () => {
        await clearTestDatabase();
    });

    // Disconnect database after testing.
    afterAll(async () => {
        await disconnectTestDatabase();
    });

    test("Should login with correct credentials", async () => {

        // Arrange: create registered account.
        await registerUser();

        // Act: login with valid credentials.
        const response = await loginUser();

        // Assert: verify login success.
        expect(response.statusCode).toBe(200);

        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe("Login successful");

        expect(response.body.data.token).toBeDefined();

        expect(response.body.data.user.email_id)
            .toBe("sahil@gmail.com");
    });

    test("Should reject incorrect password", async () => {

        await registerUser();

        const response = await loginUser({
            password: "WrongPassword@123"
        });

        expect(response.statusCode).toBe(401);

        expect(response.body.message)
            .toBe("Invalid email or password");
    });

    test("Should reject non-existing email", async () => {

        const response = await loginUser({
            email_id: "unknown@gmail.com"
        });

        expect(response.statusCode).toBe(401);
    });

    test("Should reject inactive account", async () => {

        await registerUser();

        // Simulate administrator deactivating the account.
        await User.updateOne(
            { email_id: "sahil@gmail.com" },
            { $set: { isActive: false } }
        );

        const response = await loginUser();

        expect(response.statusCode).toBe(403);

        expect(response.body.message)
            .toBe("Account is inactive");
    });

    test("Should reject missing password", async () => {

        const response = await api
            .post("/api/auth/login")
            .send({
                email_id: "sahil@gmail.com"
            });

        expect(response.statusCode).toBe(400);
    });

    test("Should reject login with invalid email format", async () => {

        const response = await api
            .post("/api/auth/login")
            .send({
                email_id: "invalid-email",
                password: "Password@123"
            });

        expect(response.statusCode).toBe(400);
    });

    test("Should access protected route with valid JWT", async () => {

        // Register and obtain a JWT.
        await registerUser();

        const loginResponse = await loginUser();

        const token = loginResponse.body.data.token;

        // Send token to protected endpoint.
        const response = await api
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);

        expect(response.body.success).toBe(true);

        expect(response.body.data.user.email_id)
            .toBe("sahil@gmail.com");
    });

    test("Should reject protected route without JWT", async () => {

        const response = await api.get("/api/auth/me");

        expect(response.statusCode).toBe(401);
    });

    test("Should reject invalid JWT", async () => {

        const response = await api
            .get("/api/auth/me")
            .set("Authorization", "Bearer invalid_token");

        expect(response.statusCode).toBe(401);
    });
});