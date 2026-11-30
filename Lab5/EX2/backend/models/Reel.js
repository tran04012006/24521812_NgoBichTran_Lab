import mongoose from "mongoose";

const reelSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true
    },

    title: {
      type: String,
      required: true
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
  },
  {
    timestamps: true
  }
);

const Reel = mongoose.model(
  "Reel",
  reelSchema
);

export default Reel;