import { Router } from "express";

import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";

const router = Router();

router.get("/me", verifyFirebaseToken, (req, res) => {
  res.set("Cache-Control", "no-store");
  return res.status(200).json({
    message: "Authentication successful",
    user: req.user
  });
});

export default router;
