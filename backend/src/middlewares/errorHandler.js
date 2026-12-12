// Centralized error handler keeps controllers free of repeated response formatting.
const errorHandler = (error, req, res, next) => {
    if (res.headersSent) return next(error);

    if (error.code === 11000) {
        return res.status(409).json({ success: false, message: "Event code already exists." });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ success: false, message: error.message });
    }

    const status = error.statusCode || 500;
    res.status(status).json({
        success: false,
        message: status === 500 ? "Internal server error." : error.message
    });
};

module.exports = errorHandler;
