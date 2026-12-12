const mongoose = require("mongoose");

// Define the structure and validation rules for registered users.
const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, "First name is required"],
            trim: true,
            minlength: 2,
            maxlength: 30,
            match: [/^[\p{L}][\p{L}\s'-]*$/u, "Invalid first name"]
        },

        lastName: {
            type: String,
            required: [true, "Last name is required"],
            trim: true,
            minlength: 2,
            maxlength: 30,
            match: [/^[\p{L}][\p{L}\s'-]*$/u, "Invalid last name"]
        },

        mobileNo: {
            type: String,
            required: [true, "Mobile number is required"],
            unique: true,
            match: [/^[6-9]\d{9}$/, "Invalid Indian mobile number"]
        },

        email_id: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"]
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        // Only trusted backend code should change account activation.
        isActive: {
            type: Boolean,
            default: true
        },
        role: {
            type: String,
            enum: ["user", "admin"],
             default: "user"
        }
    },
    {
        timestamps: true
    }
);

// Export the Mongoose model.
module.exports = mongoose.model("User", userSchema);