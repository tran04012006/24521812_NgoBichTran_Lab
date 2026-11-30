import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      trim: true
    },

    senderUid: {
      type: String,
      required: true
    },

    senderName: {
      type: String,
      required: true
    },

    role: {
      type: String,
      required: true,

      enum: ["user", "admin"],

      default: "user"
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    }
  },
  {
    timestamps: true
  }
);

const Message = mongoose.model(
  "Message",
  messageSchema
);

export default Message;