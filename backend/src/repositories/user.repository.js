const User = require("../models/user.model");

// Repository handles database operations only.
class UserRepository {

    // Find user by email, including password hash for login.
    async findByEmail(email) {
        return User.findOne({
            email_id: email
        }).select("+password");
    }

    // Create a new user document.
    async create(userData) {
        const user = await User.create(userData);

        // Return a safe user object without the password.
        return User.findById(user._id).select("-password");
    }

    // Find a user by their MongoDB ID.
    async findById(id) {
        return User.findById(id).select("-password");
    }
}

// Export repository.
module.exports = UserRepository;