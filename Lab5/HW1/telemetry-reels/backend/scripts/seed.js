import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Reel from "../models/Reel.js";

try {
  const file = new URL("../data/reels.json", import.meta.url);
  const reels = JSON.parse(await readFile(file, "utf8"));

  await connectDB();
  const result = await Reel.bulkWrite(reels.map(({ _id, ...fields }) => ({
    updateOne: {
      filter: { _id },
      update: { $setOnInsert: fields },
      upsert: true
    }
  })));

  console.log(`Inserted ${result.upsertedCount} mock reels. ${result.matchedCount} already existed.`);
} catch (error) {
  console.error("Failed to seed reels:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
