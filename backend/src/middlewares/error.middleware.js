// Centralized error handler keeps controllers clean.
const errorHandler = (error, req, res, next) => {

    // Handle duplicate MongoDB fields.
    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0];

        return res.status(409).json({
            success: false,
            message: `${field || "Field"} already exists`
        });
    }

    // Handle Mongoose schema validation errors.
    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Database validation failed",
            errors: Object.values(error.errors).map(item => item.message)
        });
    }

    // Handle business logic errors.
    const knownErrors = {
        "Email already registered": 409,
        "Invalid email or password": 401,
        "Account is inactive": 403
    };

    const statusCode = knownErrors[error.message] || 500;

    // Do not expose internal error details in production.
    return res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? "Internal server error"
            : error.message
    });
};

module.exports = errorHandler;