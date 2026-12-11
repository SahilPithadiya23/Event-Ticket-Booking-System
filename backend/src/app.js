const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middlewares/error.middleware");

// Create Express application.
const app = express();

// Enable JSON request parsing.
app.use(express.json());

// Allow requests from the React frontend.
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

// Authentication routes.
app.use("/api/auth", authRoutes);

// Basic health check.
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

// Register error handler after routes.
app.use(errorHandler);

module.exports = app;