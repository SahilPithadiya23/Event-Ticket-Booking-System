const jwt = require("jsonwebtoken");

// Keep token generation in one dedicated utility.
class TokenGenerator {

    // Generate a JWT containing the user's identifier.
    generate(user) {
        return jwt.sign(
            {
                userId: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );
    }

    // Verify token signature and expiry.
    verify(token) {
        return jwt.verify(token, process.env.JWT_SECRET);
    }
}

// Export a reusable token generator.
module.exports = new TokenGenerator();