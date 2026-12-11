const { body, validationResult } = require("express-validator");

// Define validation rules for registration.
const registerValidation = [
    body("firstName")
        .trim()
        .isLength({ min: 2, max: 30 })
        .withMessage("First name must contain 2-30 characters")
        .matches(/^[\p{L}][\p{L}\s'-]*$/u)
        .withMessage("Invalid first name"),

    body("lastName")
        .trim()
        .isLength({ min: 2, max: 30 })
        .withMessage("Last name must contain 2-30 characters")
        .matches(/^[\p{L}][\p{L}\s'-]*$/u)
        .withMessage("Invalid last name"),

    body("mobileNo")
        .trim()
        .matches(/^[6-9]\d{9}$/)
        .withMessage("Enter a valid 10-digit Indian mobile number"),

    body("email_id")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address")
        .normalizeEmail(),

    body("password")
        .isString()
        .isLength({ min: 8, max: 72 })
        .withMessage("Password must contain 8-72 characters")
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S+$/)
        .withMessage(
            "Password must include uppercase, lowercase, number and special character"
        )
];

// Define validation rules for login.
const loginValidation = [
    body("email_id")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address")
        .normalizeEmail(),

    body("password")
        .isString()
        .notEmpty()
        .withMessage("Password is required")
];

// Return validation errors before controller execution.
const validateRequest = (req, res, next) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
};

// Export all validators.
module.exports = {
    registerValidation,
    loginValidation,
    validateRequest
};