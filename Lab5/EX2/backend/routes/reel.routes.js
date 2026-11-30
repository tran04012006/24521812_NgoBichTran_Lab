import { Router } from "express";

import Reel from "../models/Reel.js";

import {
  verifyToken
} from "../middleware/verifyToken.js";

const router = Router();

// Get reels
router.get("/", verifyToken, async (req, res) => {
  const reels = await Reel.find().sort({
    _id: 1
  });

  res.json(reels);
});

// Atomic endorsement counter
router.patch(
  "/:id/endorse",

  verifyToken,

  async (req, res) => {
    const reel = await Reel.findByIdAndUpdate(
      req.params.id,

      {
        $inc: {
          endorsements: 1
        }
      },

      {
        new: true
      }
    );

    if (!reel) {
      return res.status(404).json({
        message: "Reel not found"
      });
    }

    res.json(reel);
  }
);

export default router;