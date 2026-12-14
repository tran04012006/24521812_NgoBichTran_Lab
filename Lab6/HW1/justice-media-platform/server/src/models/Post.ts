import {
  Schema,
  model,
  type InferSchemaType,
} from "mongoose";

const postSchema = new Schema(
  {
    authorId: {
      type: String,
      required: true,
      trim: true,
    },

    authorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 128,
    },

    authorAvatar: {
      type: String,
      default: "",
      trim: true,
    },

    content: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },

    mediaUrl: {
      type: String,
      default: "",
      trim: true,
    },

    mediaPublicId: {
      type: String,
      default: "",
      trim: true,
    },

    mediaType: {
      type: String,
      enum: ["image", "video", null],
      default: null,
    },

    likes: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

postSchema.index({ createdAt: -1 });

postSchema.pre("validate", function () {
  if (!this.content && !this.mediaUrl) {
    this.invalidate(
      "content",
      "Post must contain text or media"
    );
  }

  const hasAnyMedia = Boolean(
    this.mediaUrl ||
    this.mediaPublicId ||
    this.mediaType
  );

  const hasCompleteMedia = Boolean(
    this.mediaUrl &&
    this.mediaPublicId &&
    this.mediaType
  );

  if (hasAnyMedia && !hasCompleteMedia) {
    this.invalidate(
      "mediaUrl",
      "Incomplete media information"
    );
  }
});

export type PostDocument = InferSchemaType<
  typeof postSchema
>;

export const Post = model<PostDocument>(
  "Post",
  postSchema
);
