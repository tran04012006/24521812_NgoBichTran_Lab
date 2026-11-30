
const express = require("express");
const Reel = require("../models/Reel");

const router = express.Router();

// ==========================================
// GET ALL REELS
// ==========================================

router.get("/", async (req, res) => {
    const reels = await Reel.find();

    res.status(200).json(reels);
});

// ==========================================
// GET REEL BY ID
// ==========================================

router.get("/:id", async (req, res) => {
    const reel = await Reel.findById(req.params.id);

    if (!reel) {
        return res.status(404).json({
            error: "Reel not found"
        });
    }

    res.status(200).json(reel);
});

// ==========================================
// CREATE REEL
// ==========================================

router.post("/", async (req, res) => {
    const reel = await Reel.create(req.body);

    res.status(201).json(reel);
});

// ==========================================
// UPDATE REEL
// ==========================================

router.patch("/:id", async (req, res) => {
    const reel = await Reel.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
            new: true,
            runValidators: true
        }
    );

    if (!reel) {
        return res.status(404).json({
            error: "Reel not found"
        });
    }

    res.status(200).json(reel);
});

// ==========================================
// DELETE REEL
// ==========================================

router.delete("/:id", async (req, res) => {
    const reel = await Reel.findByIdAndDelete(
        req.params.id
    );

    if (!reel) {
        return res.status(404).json({
            error: "Reel not found"
        });
    }

    res.status(200).json({
        message: "Reel deleted successfully"
    });
});

// ==========================================
// ENDORSE REEL
// ==========================================

router.patch("/:id/endorse", async (req, res) => {
    const { id } = req.params;

    res.status(501).json({
        message: "Endorsement operation not implemented",
        reelId: id
    });
});

router.patch("/:id/endorse", async (req, res) => {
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

    res.status(200).json(reel);
});

module.exports = router;
