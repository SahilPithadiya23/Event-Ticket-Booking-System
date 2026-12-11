const bcrypt = require("bcryptjs");

// Keep password hashing and comparison separate from authentication logic.
class PasswordHasher {

    // Convert plain password into a secure hash.
    async hash(password) {
        return bcrypt.hash(password, 12);
    }

    // Compare entered password with the stored hash.
    async compare(password, hashedPassword) {
        return bcrypt.compare(password, hashedPassword);
    }
}

// Export a reusable hasher instance.
module.exports = new PasswordHasher();