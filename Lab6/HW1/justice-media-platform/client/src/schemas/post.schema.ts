import { z } from "zod";

export const MAX_CONTENT_LENGTH = 2000;

export const MAX_IMAGE_SIZE =
  10 * 1024 * 1024;

export const MAX_VIDEO_SIZE =
  50 * 1024 * 1024;

export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
];

export const ACCEPTED_MEDIA_TYPES = [
  ...IMAGE_TYPES,
  ...VIDEO_TYPES,
];

export const mediaFileSchema = z
  .instanceof(File)
  .superRefine((file, ctx) => {
    if (!ACCEPTED_MEDIA_TYPES.includes(file.type)) {
      ctx.addIssue({
        code: "custom",
        message:
          "Please select a JPEG, PNG, WebP, GIF, MP4 or WebM file.",
      });

      return;
    }

    if (file.size === 0) {
      ctx.addIssue({
        code: "custom",
        message: "The selected file is empty.",
      });

      return;
    }

    if (
      IMAGE_TYPES.includes(file.type) &&
      file.size > MAX_IMAGE_SIZE
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Images must not exceed 10 MB.",
      });
    }

    if (
      VIDEO_TYPES.includes(file.type) &&
      file.size > MAX_VIDEO_SIZE
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Videos must not exceed 50 MB.",
      });
    }
  });

export const postFormSchema = z
  .object({
    content: z
      .string()
      .trim()
      .max(
        MAX_CONTENT_LENGTH,
        "Content must not exceed 2000 characters."
      ),

    file: mediaFileSchema.nullable(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.content && !data.file) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message:
          "Please enter text or select a media file.",
      });
    }
  });
