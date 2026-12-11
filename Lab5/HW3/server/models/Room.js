import mongoose from "mongoose";
import { ROOM_IDS } from "../constants/rooms.js";

const roomSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
      enum: ROOM_IDS
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    }
  },
  {
    collection: "rooms",
    versionKey: false
  }
);

const Room = mongoose.model("Room", roomSchema);

export default Room;
