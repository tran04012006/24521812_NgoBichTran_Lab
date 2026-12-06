import express from "express";
import mongoose from "mongoose";
import AppealSignature from "../models/AppealSignature.js";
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

router.patch("/:id/endorse", async (req, res) => {
  const { id } = req.params;
  const voterHash = req.body?.voterHash;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: "Invalid reel ID" });
  }

  if (typeof voterHash !== "string" || !voterHash.trim() || voterHash.length > 128) {
    return res.status(400).json({ message: "Invalid voterHash" });
  }

  try {
    const updatedReel = await mongoose.connection.transaction(async (session) => {
      const reel = await Reel.findByIdAndUpdate(
        id,
        { $inc: { endorseCount: 1 } },
        { new: true, session }
      );

      if (!reel) {
        return null;
      }

      // A duplicate signature aborts the transaction and rolls back the increment.
      await AppealSignature.create(
        [{ reelId: reel._id, voterHash: voterHash.trim() }],
        { session }
      );

      return reel;
    });

    if (!updatedReel) {
      return res.status(404).json({ message: "Reel not found" });
    }

    return res.json({
      message: "Endorsement successful",
      reelId: updatedReel._id,
      endorseCount: updatedReel.endorseCount
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "You have already endorsed this reel" });
    }

    console.error("Endorsement failed:", error.message);
    return res.status(500).json({ message: "Failed to endorse reel" });
  }
});

export default router;
