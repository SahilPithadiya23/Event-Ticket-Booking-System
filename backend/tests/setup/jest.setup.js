// Set a fixed JWT secret for automated tests.
process.env.JWT_SECRET = "test_jwt_secret_for_event_booking";

// Keep token expiry predictable during testing.
process.env.JWT_EXPIRES_IN = "1h";

// Set test environment.
process.env.NODE_ENV = "test";