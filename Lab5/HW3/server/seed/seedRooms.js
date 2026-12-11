import Room from "../models/Room.js";
import { ROOMS } from "../constants/rooms.js";

export async function seedRooms() {
  for (const room of ROOMS) {
    await Room.updateOne(
      {
        _id: room._id
      },
      {
        $set: {
          name: room.name,
          description: room.description
        }
      },
      {
        upsert: true,
        runValidators: true
      }
    );
  }

  console.log("Default chat rooms initialized");
}
