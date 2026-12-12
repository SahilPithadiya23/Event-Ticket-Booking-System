
const errorHandler = (error, req, res, next) => {

    // If response headers are already sent, pass error to Express.
    if (res.headersSent) {
        return next(error);
    }

    // Log unexpected server errors for debugging.
   if (
    !error.isOperational &&
    error.name !== "CastError" &&
    error.name !== "ValidationError"
) {
    console.error(error);
}

    // Handle duplicate MongoDB fields.
    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0];

        return res.status(409).json({
            success: false,
            message: field === "eventCode"
                ? "Event code already exists."
                : `${field || "Field"} already exists.`
        });
    }

    // Handle Mongoose validation errors.
    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Database validation failed.",
            errors: Object.values(error.errors).map(
                item => item.message
            )
        });
    }

    // Handle invalid MongoDB ObjectId.
    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID format."
        });
    }

    // Handle known authentication errors.
    const knownErrors = {
        "Email already registered": 409,
        "Invalid email or password": 401,
        "Account is inactive": 403
    };

    // Determine appropriate HTTP status code.
    const statusCode =
        error.statusCode ||
        knownErrors[error.message] ||
        500;

    // Send final error response.
    return res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? "Internal server error."
            : error.message || "Internal Server Error"
    });
};

module.exports = errorHandler;
