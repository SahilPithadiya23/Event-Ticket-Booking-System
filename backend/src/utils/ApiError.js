// Standard application error used to return consistent HTTP errors.
class ApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = "ApiError";
    }
}

module.exports = ApiError;
