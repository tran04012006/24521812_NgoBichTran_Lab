import mongoose from "mongoose";
import { env } from "./env.js";
import { Post } from "../models/Post.js";

export async function connectDatabase(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected successfully");

  await Post.init();

  console.log("Post model initialized successfully");
}
