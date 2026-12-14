import { z } from "zod";
import { env } from "../config/env.js";

const mediaUrlSchema = z
  .string()
  .trim()
  .url("Invalid media URL")
  .refine(
    (value) => {
      try {
        const url = new URL(value);

        const cloudName = env.CLOUDINARY_CLOUD_NAME;

        return (
          url.protocol === "https:" &&
          url.hostname === "res.cloudinary.com" &&
          url.pathname.startsWith(`/${cloudName}/`)
        );
      } catch {
        return false;
      }
    },
    {
      message: "Invalid Cloudinary media URL",
    }
  );

export const createPostSchema = z
  .object({
    content: z
      .string()
      .trim()
      .max(
        2000,
        "Content must not exceed 2000 characters"
      )
      .default(""),

    mediaUrl: mediaUrlSchema.optional(),

    mediaPublicId: z
      .string()
      .trim()
      .min(1, "Media public ID is required")
      .max(255)
      .optional(),

    mediaType: z
      .enum(["image", "video"])
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.content && !data.mediaUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message: "Post must contain text or media",
      });
    }

    const hasAnyMedia = Boolean(
      data.mediaUrl ||
      data.mediaPublicId ||
      data.mediaType
    );

    const hasCompleteMedia = Boolean(
      data.mediaUrl &&
      data.mediaPublicId &&
      data.mediaType
    );

    if (hasAnyMedia && !hasCompleteMedia) {
      ctx.addIssue({
        code: "custom",
        path: ["mediaUrl"],
        message: "Incomplete media information",
      });
    }
  });

export const postIdSchema = z.object({
  id: z
    .string()
    .regex(
      /^[a-fA-F0-9]{24}$/,
      "Invalid post ID"
    ),
});

export type CreatePostInput = z.infer<
  typeof createPostSchema
>;

export type PostIdInput = z.infer<
  typeof postIdSchema
>;
