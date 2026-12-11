import mongoose from "mongoose";
import { ROOM_IDS } from "../constants/rooms.js";

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      enum: ROOM_IDS,
      ref: "Room",
      immutable: true
    },

    senderUid: {
      type: String,
      required: true,
      trim: true
    },

    senderName: {
      type: String,
      required: true,
      trim: true
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    }
  },
  {
    collection: "messages",
    timestamps: {
      createdAt: true,
      updatedAt: false
    },
    versionKey: false
  }
);

messageSchema.index({
  roomId: 1,
  createdAt: -1,
  _id: -1
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
