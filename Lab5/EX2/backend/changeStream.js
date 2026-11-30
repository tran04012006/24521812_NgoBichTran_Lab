import Message from "./models/Message.js";

import pusher from "./config/pusher.js";

export function startChangeStream() {
  const messageStream = Message.watch([
    {
      $match: {
        operationType: "insert"
      }
    }
  ]);

  messageStream.on(
    "change",

    async (change) => {
      try {
        const doc = change.fullDocument;

        await pusher.trigger(
          `room-${doc.roomId}`,

          "chat-message",

          {
            _id: doc._id.toString(),

            text: doc.text,

            senderName: doc.senderName,

            createdAt: doc.createdAt
          }
        );

        console.log(
          `Message broadcast: ${doc._id}`
        );
      } catch (error) {
        console.error(
          "Pusher broadcast failed:",
          error.message
        );
      }
    }
  );

  messageStream.on("error", (error) => {
    console.error(
      "Change Stream error:",
      error.message
    );

    // Stop the process instead of silently
    // continuing without real-time messaging.
    process.exit(1);
  });

  console.log("Message Change Stream started");

  return messageStream;
}