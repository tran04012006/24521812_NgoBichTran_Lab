import express from "express";
import Reel from "../models/Reel.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const reels = await Reel.find().sort({ _id: 1 }).lean();
    res.json(reels);
  } catch (error) {
    console.error("Failed to fetch reels:", error.message);
    res.status(500).json({ message: "Failed to fetch reels" });
  }
});

export default router;
