
const mongoose = require("mongoose");

// ==========================================
// REEL SCHEMA
// ==========================================

const reelSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    description: {
        type: String
    },

    videoUrl: {
        type: String,
        required: true
    },

    endorsements: {
        type: Number,
        default: 0,
        min: 0
    }
});

// ==========================================
// REEL MODEL
// ==========================================

module.exports = mongoose.model("Reel", reelSchema);
