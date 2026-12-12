
class AppError extends Error {
    constructor(message, statusCode = 500) {
        super(message);

        // Store the HTTP status associated with this application error.
        this.statusCode = statusCode;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
