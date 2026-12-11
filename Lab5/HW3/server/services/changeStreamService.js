import { ROOM_IDS } from "../constants/rooms.js";
import Message from "../models/Message.js";

let currentRun = null;

async function processChange(roomId, change, onMessage) {
  const document = change.fullDocument;
  if (!document) {
    return;
  }

  const message = {
    _id: document._id.toString(),
    roomId: document.roomId,
    senderUid: document.senderUid,
    senderName: document.senderName,
    text: document.text,
    createdAt: document.createdAt.toISOString()
  };

  console.log(`[Change Stream][${roomId}] New message: ${message._id}`);
  await onMessage(message);
}

async function consumeChanges(run, roomId, stream, firstChange, onMessage, onError) {
  try {
    if (firstChange && !run.closing) {
      await processChange(roomId, firstChange, onMessage);
    }

    if (run.closing) {
      return;
    }

    for await (const change of stream) {
      if (run.closing) {
        return;
      }
      await processChange(roomId, change, onMessage);
    }

    if (!run.closing) {
      throw new Error("Change Stream closed unexpectedly");
    }
  } catch (error) {
    if (!run.closing) {
      console.error(`[Change Stream][${roomId}] Error:`, error.name);
      try {
        await onError(error);
      } catch (handlerError) {
        console.error("[Change Stream] Error handler failed:", handlerError.name);
      }
    }
  }
}

async function openStreams(run, onMessage, onError) {
  const collection = Message.db.db.collection(Message.collection.name);
  const initialChanges = new Map();

  for (const roomId of ROOM_IDS) {
    const stream = collection.watch([
      { $match: { operationType: "insert", "fullDocument.roomId": roomId } }
    ], { maxAwaitTimeMS: 1000 });
    run.streams.set(roomId, stream);

    // The driver opens the cursor lazily and may return an insert on its first read.
    const firstChange = await stream.tryNext();
    if (run.closing) {
      return;
    }

    initialChanges.set(roomId, firstChange);
    console.log(`[Change Stream] Listening to room: ${roomId}`);
  }

  for (const [roomId, stream] of run.streams) {
    void consumeChanges(run, roomId, stream, initialChanges.get(roomId), onMessage, onError);
  }

  console.log(`Active Change Streams: ${run.streams.size}`);
}

function closeRun(run) {
  if (run.closing) {
    return run.closing;
  }

  run.closing = Promise.resolve().then(async () => {
    const results = await Promise.allSettled(
      [...run.streams].map(async ([roomId, stream]) => {
        await stream.close();
        console.log(`[Change Stream] Closed room: ${roomId}`);
      })
    );

    const errors = results
      .filter((result) => result.status === "rejected")
      .map((result) => result.reason);
    if (errors.length > 0) {
      throw new AggregateError(errors, "Could not close all Change Streams");
    }
  }).finally(() => {
    currentRun = null;
  });

  return run.closing;
}

export function startChangeStreams(onMessage = () => {}, onError = () => {}) {
  if (currentRun) {
    if (currentRun.closing) {
      return Promise.reject(new Error("Change Streams are shutting down"));
    }
    return currentRun.ready;
  }

  const run = { streams: new Map(), closing: null, ready: null };
  currentRun = run;
  run.ready = openStreams(run, onMessage, onError).catch(async (error) => {
    try {
      await closeRun(run);
    } catch (closeError) {
      console.error("[Change Stream] Startup cleanup failed:", closeError.name);
    }
    throw error;
  });

  return run.ready;
}

export async function stopChangeStreams() {
  if (currentRun) {
    await closeRun(currentRun);
  }
}

export function getActiveStreamCount() {
  return currentRun?.streams.size ?? 0;
}
