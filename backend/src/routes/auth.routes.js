const express = require("express");

const UserRepository = require("../repositories/user.repository");
const AuthService = require("../services/auth.service");
const AuthController = require("../controllers/auth.controller");

const passwordHasher = require("../utils/passwordHasher");
const tokenGenerator = require("../utils/tokenGenerator");

const authenticate = require("../middlewares/auth.middleware");

const {
    registerValidation,
    loginValidation,
    validateRequest
} = require("../validators/auth.validator");

// Create dependencies and inject them into the service.
const userRepository = new UserRepository();

const authService = new AuthService({
    userRepository,
    passwordHasher,
    tokenGenerator
});

// Create controller using the authentication service.
const authController = new AuthController(authService);

const router = express.Router();

// Public registration endpoint.
router.post(
    "/register",
    registerValidation,
    validateRequest,
    authController.register
);

// Public login endpoint.
router.post(
    "/login",
    loginValidation,
    validateRequest,
    authController.login
);

// Protected endpoint to check the logged-in user's details.
router.get("/me", authenticate, (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            user: req.user
        }
    });
});

module.exports = router;