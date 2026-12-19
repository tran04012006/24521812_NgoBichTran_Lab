import { randomUUID } from "node:crypto";

import type {
  Request,
  Response,
} from "express";

import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import { env } from "../config/env.js";

import {
  signMediaSchema,
} from "../schemas/media.schema.js";

export function signMediaUpload(
  req: Request,
  res: Response
): void {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });

    return;
  }

  const validation = signMediaSchema.safeParse(
    req.body
  );

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid media upload request",
      errors: validation.error.issues,
    });

    return;
  }

  if (!isCloudinaryConfigured) {
    res.status(503).json({
      success: false,
      message: "Cloudinary is not configured",
    });
    return;
  }

  const { resourceType } = validation.data;

  try {
    const timestamp = Math.floor(
      Date.now() / 1000
    );

    const publicId =
      `justice-media/${req.user.uid}/${randomUUID()}`;

    const uploadParams = {
      timestamp,
      public_id: publicId,
      overwrite: "false",
    };

    const signature =
      cloudinary.utils.api_sign_request(
        uploadParams,
        env.CLOUDINARY_API_SECRET
      );

    const uploadUrl =
      `https://api.cloudinary.com/v1_1/` +
      `${env.CLOUDINARY_CLOUD_NAME}/` +
      `${resourceType}/upload`;

    res.setHeader("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      data: {
        signature,
        timestamp,
        publicId,
        overwrite: uploadParams.overwrite,
        apiKey: env.CLOUDINARY_API_KEY,
        cloudName: env.CLOUDINARY_CLOUD_NAME,
        resourceType,
        uploadUrl,
      },
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to generate upload signature",
    });
  }
}
