import express from "express";

import { randomUUID } from "node:crypto";

import {
  createPresignedPost,
} from "@aws-sdk/s3-presigned-post";

import { s3, BUCKET } from "../config/s3.js";

import {
  MAX_FILE_SIZE,
  UPLOAD_EXPIRES_IN,
  ALLOWED_TYPES,
} from "../config/upload.js";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  confirmUpload,
  getOwnerHash,
} from "../services/uploadService.js";

const router = express.Router();

router.post("/sign", authMiddleware, async (req, res) => {
  const { contentType, fileSize } = req.body ?? {};

  if (!ALLOWED_TYPES.has(contentType)) {
    return res.status(415).json({
      message: "Only JPEG, PNG and WebP images are allowed",
    });
  }

  if (!Number.isSafeInteger(fileSize) || fileSize <= 0) {
    return res.status(400).json({
      message: "Invalid file size",
    });
  }

  if (fileSize > MAX_FILE_SIZE) {
    return res.status(413).json({
      message: "File size must not exceed 5 MB",
    });
  }

  const extension = ALLOWED_TYPES.get(contentType);

  const owner = getOwnerHash(req.user.uid);

  const key = `pending/${owner}/${randomUUID()}.${extension}`;

  const { url, fields } = await createPresignedPost(s3, {
    Bucket: BUCKET,

    Key: key,

    Expires: UPLOAD_EXPIRES_IN,

    Fields: {
      "Content-Type": contentType,
    },

    Conditions: [
      ["eq", "$Content-Type", contentType],
      ["content-length-range", fileSize, fileSize],
    ],
  });

  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    url,
    fields,
    key,
    expiresIn: UPLOAD_EXPIRES_IN,
  });
});

router.post(
  "/confirm",
  authMiddleware,
  async (req, res, next) => {
    const { key } = req.body ?? {};

    if (!key || typeof key !== "string") {
      return res.status(400).json({
        message: "Upload key is required",
      });
    }

    try {
      const result = await confirmUpload(
        req.user.uid,
        key
      );

      return res.status(200).json({
        message: "Upload verified successfully",
        ...result,
      });
    } catch (error) {
      if (error.status && error.status < 500) {
        return res.status(error.status).json({
          message: error.message,
        });
      }

      next(error);
    }
  }
);

export default router;
