import "dotenv/config";
import mongoose from "mongoose";

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Missing MONGODB_URI");
  }

  await mongoose.connect(
    process.env.MONGODB_URI
  );

  console.log("MongoDB connected");
}