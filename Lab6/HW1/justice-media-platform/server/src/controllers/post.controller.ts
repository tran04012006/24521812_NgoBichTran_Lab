import type {
  Request,
  Response,
} from "express";

import { Post } from "../models/Post.js";

import {
  cloudinary,
} from "../config/cloudinary.js";

import {
  publishPostEvent,
} from "../config/pusher.js";

import {
  createPostSchema,
  postIdSchema,
  type CreatePostInput,
} from "../schemas/post.schema.js";

// ==========================================
// VERIFY CLOUDINARY MEDIA
// ==========================================

async function verifyMedia(
  input: CreatePostInput,
  uid: string
): Promise<boolean> {
  const {
    mediaUrl,
    mediaPublicId,
    mediaType,
  } = input;

  if (!mediaUrl && !mediaPublicId && !mediaType) {
    return true;
  }

  if (!mediaUrl || !mediaPublicId || !mediaType) {
    return false;
  }

  const expectedPrefix = `justice-media/${uid}/`;

  if (!mediaPublicId.startsWith(expectedPrefix)) {
    return false;
  }

  const assetId = mediaPublicId.slice(
    expectedPrefix.length
  );

  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(assetId)) {
    return false;
  }

  try {
    const resource = await cloudinary.api.resource(
      mediaPublicId,
      {
        resource_type: mediaType,
        type: "upload",
      }
    );

    return (
      resource.public_id === mediaPublicId &&
      resource.resource_type === mediaType &&
      resource.secure_url === mediaUrl
    );
  } catch (error: unknown) {
    // The Cloudinary Admin API may wrap the HTTP error in an error property.
    const cause = error && typeof error === "object" && "error" in error
      ? error.error
      : error;
    if (
      typeof cause === "object" &&
      cause !== null &&
      "http_code" in cause &&
      cause.http_code === 404
    ) {
      return false;
    }

    throw error;
  }
}

// ==========================================
// GET /api/v2/posts
// ==========================================

export async function getPosts(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const posts = await Post.find()
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .lean();

    res.status(200).json({
      success: true,
      data: posts,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve posts",
    });
  }
}

// ==========================================
// GET /api/v2/posts/:id
// ==========================================

export async function getPostById(
  req: Request,
  res: Response
): Promise<void> {
  const validation = postIdSchema.safeParse(
    req.params
  );

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid post ID",
    });

    return;
  }

  try {
    const post = await Post.findById(
      validation.data.id
    ).lean();

    if (!post) {
      res.status(404).json({
        success: false,
        message: "Post not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve post",
    });
  }
}

// ==========================================
// POST /api/v2/posts
// ==========================================

export async function createPost(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });

    return;
  }

  const validation = createPostSchema.safeParse(
    req.body
  );

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid post data",
      errors: validation.error.issues,
    });

    return;
  }

  const user = req.user;

  const {
    content,
    mediaUrl,
    mediaPublicId,
    mediaType,
  } = validation.data;

  try {
    const validMedia = await verifyMedia(
      validation.data,
      user.uid
    );

    if (!validMedia) {
      res.status(400).json({
        success: false,
        message: "Invalid or unauthorized media",
      });

      return;
    }
  } catch {
    res.status(502).json({
      success: false,
      message: "Unable to verify uploaded media",
    });

    return;
  }

  try {
    const displayName =
      typeof user.name === "string"
        ? user.name.trim().slice(0, 128)
        : "";

    const avatar =
      typeof user.picture === "string"
        ? user.picture
        : "";

    const post = await Post.create({
      authorId: user.uid,

      authorName: displayName || "User",

      authorAvatar: avatar,

      content,

      mediaUrl: mediaUrl ?? "",

      mediaPublicId: mediaPublicId ?? "",

      mediaType: mediaType ?? null,

      likes: [],
    });

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
    });

    void publishPostEvent(
      "post-created",
      post._id.toString()
    );
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to create post",
    });
  }
}

// ==========================================
// PATCH /api/v2/posts/:id/like
// ==========================================

export async function toggleLike(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });

    return;
  }

  const validation = postIdSchema.safeParse(
    req.params
  );

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid post ID",
      errors: validation.error.issues,
    });

    return;
  }

  const { id } = validation.data;

  const userId = req.user.uid;

  try {
    const post = await Post.findOneAndUpdate(
      { _id: id },
      [
        {
          $set: {
            likes: {
              $cond: [
                {
                  $in: [
                    { $literal: userId },
                    "$likes",
                  ],
                },

                {
                  $setDifference: [
                    "$likes",
                    { $literal: [userId] },
                  ],
                },

                {
                  $setUnion: [
                    "$likes",
                    { $literal: [userId] },
                  ],
                },
              ],
            },

            __v: {
              $add: [
                {
                  $ifNull: ["$__v", 0],
                },
                1,
              ],
            },

            updatedAt: "$$NOW",
          },
        },
      ],
      {
        new: true,
        timestamps: false,
      }
    );

    if (!post) {
      res.status(404).json({
        success: false,
        message: "Post not found",
      });

      return;
    }

    const liked = post.likes.includes(userId);

    res.status(200).json({
      success: true,

      message: liked
        ? "Post liked successfully"
        : "Post unliked successfully",

      liked,

      likesCount: post.likes.length,

      data: post,
    });

    void publishPostEvent(
      "post-updated",
      post._id.toString()
    );
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to update likes",
    });
  }
}
