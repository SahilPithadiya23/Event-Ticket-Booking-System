const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const eventRoutes = require("./routes/event.routes");

const errorHandler = require("./middlewares/error.middleware");

const app = express();

// Enable CORS for React frontend.
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173"
    })
);

// Parse JSON request bodies.
app.use(express.json());

// Authentication Routes.
app.use("/api/auth", authRoutes);

// Event Routes.
app.use("/api/events", eventRoutes);

// Basic Health Check.
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Event Ticket Booking API is running"
    });
});

// Handle Unknown Routes.
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global Error Handler (must be last).
app.use(errorHandler);

module.exports = app;
