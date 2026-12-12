module.exports = {
    testEnvironment: "node",

    // Load environment configuration if this file contains dotenv setup.
    setupFiles: ["<rootDir>/tests/setup/jest.setup.js"],

    // One shared MongoDB connection for test files.
    setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],

    testMatch: ["**/tests/**/*.test.js"],

    clearMocks: true,
    restoreMocks: true,

    testTimeout: 30000
};