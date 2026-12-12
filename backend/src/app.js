
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const eventRoutes = require("./routes/event.routes");
const bookingRoutes = require("./routes/booking.routes");
const categoryRoutes = require("./routes/category.routes");

const errorHandler =
    require("./middlewares/error.middleware");

const app = express();

// Enable CORS for React frontend.
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173"
    })
);

// Parse JSON request bodies.
app.use(express.json());

// Authentication routes.
app.use("/api/auth", authRoutes);

// Event routes.
app.use("/api/events", eventRoutes);

// Booking routes.
app.use("/api", bookingRoutes);

// Category management routes.
app.use("/api/categories", categoryRoutes);

// Health check.
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Event Ticket Booking API is running"
    });
});

// Handle unknown routes.
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global error handler.
app.use(errorHandler);

module.exports = app;
