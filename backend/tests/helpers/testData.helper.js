// Return valid registration data for authentication tests.
const getValidUserData = (overrides = {}) => {
    return {
        firstName: "Sahil",
        lastName: "Patel",
        mobileNo: "9876543210",
        email_id: "sahil@gmail.com",
        password: "Password@123",

        // Allow individual tests to override specific fields.
        ...overrides
    };
};

// Return valid login credentials.
const getValidLoginData = (overrides = {}) => {
    return {
        email_id: "sahil@gmail.com",
        password: "Password@123",
        ...overrides
    };
};

module.exports = {
    getValidUserData,
    getValidLoginData
};