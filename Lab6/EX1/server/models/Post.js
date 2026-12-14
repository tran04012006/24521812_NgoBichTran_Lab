import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    authorUid: {
      type: String,
      required: [true, "Author UID is required"],
      trim: true,
    },

    mediaUrl: {
      type: String,
      required: [true, "Media URL is required"],
      trim: true,
      match: [
        /^s3:\/\/[a-z0-9.-]+\/verified\/[a-f0-9]{64}\/[a-f0-9-]{36}\.(jpg|png|webp)$/,
        "Invalid verified media URL",
      ],
    },

    caption: {
      type: String,
      required: [true, "Caption is required"],
      trim: true,
    },

    likes: {
      type: [String],
      default: [],
    },

    verifications: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

postSchema.index({
  createdAt: -1,
  _id: -1,
});

postSchema.index({
  authorUid: 1,
  createdAt: -1,
});

const Post = mongoose.model("Post", postSchema);

export default Post;
