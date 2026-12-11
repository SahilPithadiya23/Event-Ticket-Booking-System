module.exports = {
    // Run backend tests in Node.js.
    testEnvironment: "node",

    // Load environment configuration before test files.
    setupFiles: ["<rootDir>/tests/setup/jest.setup.js"],

    // Discover test files.
    testMatch: [
        "**/tests/**/*.test.js"
    ],

    // Clear mock calls between tests.
    clearMocks: true,

    // Show detailed test results.
    verbose: true
};