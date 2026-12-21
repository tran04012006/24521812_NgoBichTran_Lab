import Pusher from "pusher";

import { env } from "./env.js";

const pusher = new Pusher({
  appId: env.PUSHER_APP_ID,

  key: env.PUSHER_KEY,

  secret: env.PUSHER_SECRET,

  cluster: env.PUSHER_CLUSTER,

  useTLS: true,
});

const CHANNEL_NAME = "justice-feed";

type PostEvent =
  | "post-created"
  | "post-updated";

export async function publishPostEvent(
  event: PostEvent,
  postId: string
): Promise<void> {
  try {
    await pusher.trigger(
      CHANNEL_NAME,
      event,
      {
        postId,
      }
    );
  } catch {
    console.error(
      `Failed to publish Pusher event: ${event}`
    );
  }
}
