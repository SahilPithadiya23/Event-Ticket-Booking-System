
const mongoose = require("mongoose");

// Store event categories independently from events.
const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        minlength: 2,
        maxlength: 50
    },

    description: {
        type: String,
        trim: true,
        maxlength: 200,
        default: ""
    }
}, {
    timestamps: true
});

// Export the Category model.
module.exports = mongoose.model("Category", categorySchema);
