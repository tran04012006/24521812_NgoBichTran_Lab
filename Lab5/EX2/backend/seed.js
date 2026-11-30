import mongoose from "mongoose";

import {
  connectDatabase
} from "./config/database.js";

import Reel from "./models/Reel.js";

const reels = [
  {
    _id: "reel-1",

    title: "Handcam POV 1",

    videoUrl: "/videos/reel1.mp4"
  },

  {
    _id: "reel-2",

    title: "Handcam POV 2",

    videoUrl: "/videos/reel2.mp4"
  },

  {
    _id: "reel-3",

    title: "Handcam POV 3",

    videoUrl: "/videos/reel3.mp4"
  }
];

async function seed() {
  try {
    await connectDatabase();

    for (const reel of reels) {
      await Reel.updateOne(
        {
          _id: reel._id
        },

        {
          $set: {
            title: reel.title,
            videoUrl: reel.videoUrl
          },

          $setOnInsert: {
            endorsements: 0
          }
        },

        {
          upsert: true
        }
      );
    }

    console.log("Reels seeded successfully");
  } catch (error) {
    console.error(error.message);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();