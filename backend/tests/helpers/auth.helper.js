const api = require("./testServer.helper");

const {
    getValidUserData,
    getValidLoginData
} = require("./testData.helper");

// Send registration request using reusable test data.
const registerUser = async (overrides = {}) => {
    return api
        .post("/api/auth/register")
        .send(getValidUserData(overrides));
};

// Send login request using reusable test data.
const loginUser = async (overrides = {}) => {
    return api
        .post("/api/auth/login")
        .send(getValidLoginData(overrides));
};

module.exports = {
    registerUser,
    loginUser
};