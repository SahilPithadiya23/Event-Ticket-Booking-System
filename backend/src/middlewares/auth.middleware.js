// Middleware protects routes that require authentication.
const tokenGenerator = require("../utils/tokenGenerator");
const UserRepository = require("../repositories/user.repository");

// Create repository for retrieving authenticated users.
const userRepository = new UserRepository();

const authenticate = async (req, res, next) => {
    try {
        // Read JWT from Authorization header.
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token required"
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify JWT signature and expiration.
        const decoded = tokenGenerator.verify(token);

        // Retrieve current account status from database.
        const user = await userRepository.findById(decoded.userId);

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "Invalid or inactive account"
            });
        }

        // Make authenticated user available to protected controllers.
        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = authenticate;