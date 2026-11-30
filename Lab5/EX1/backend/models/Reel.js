
const mongoose = require("mongoose");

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
        default: 0
    }
});

module.exports = mongoose.model("Reel", reelSchema);
