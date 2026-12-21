import { useEffect } from "react";

import Pusher from "pusher-js";

import { z } from "zod";

import { env } from "../config/env";

import {
  getPostById,
  getPosts,
} from "../services/posts";

import type { Post } from "../types/post";

const CHANNEL_NAME = "justice-feed";

const postEventSchema = z.object({
  postId: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/),
});

interface UsePusherOptions {
  onPostsReceived: (posts: Post[], source: "delta" | "snapshot") => void;

  onSyncError: (message: string) => void;
}

export function usePusher({
  onPostsReceived,
  onSyncError,
}: UsePusherOptions): void {
  useEffect(() => {
    let active = true;

    const pendingRequests = new Set<
      AbortController
    >();

    const pusher = new Pusher(
      env.VITE_PUSHER_KEY,
      {
        cluster: env.VITE_PUSHER_CLUSTER,
        forceTLS: true,
      }
    );

    const channel = pusher.subscribe(
      CHANNEL_NAME
    );

    // ==========================================
    // RETRIEVE CHANGED POST
    // ==========================================

    async function synchronizePost(
      postId: string
    ): Promise<void> {
      const controller = new AbortController();

      pendingRequests.add(controller);

      try {
        const post = await getPostById(
          postId,
          controller.signal
        );

        if (active && !controller.signal.aborted) {
          onPostsReceived([post], "delta");
        }
      } catch {
        if (active && !controller.signal.aborted) {
          onSyncError(
            "Unable to synchronize a post."
          );
        }
      } finally {
        pendingRequests.delete(controller);
      }
    }

    // ==========================================
    // HANDLE PUSHER EVENTS
    // ==========================================

    function handlePostEvent(
      payload: unknown
    ): void {
      if (!active) {
        return;
      }

      const validation =
        postEventSchema.safeParse(payload);

      if (!validation.success) {
        return;
      }

      void synchronizePost(
        validation.data.postId
      );
    }

    // ==========================================
    // INITIAL SUBSCRIPTION AND RECONNECTION
    // ==========================================

    async function synchronizeSnapshot():
      Promise<void> {
      const controller = new AbortController();

      pendingRequests.add(controller);

      try {
        const posts = await getPosts(
          controller.signal
        );

        if (active && !controller.signal.aborted) {
          onPostsReceived(posts, "snapshot");
        }
      } catch {
        if (active && !controller.signal.aborted) {
          onSyncError(
            "Unable to refresh real-time updates."
          );
        }
      } finally {
        pendingRequests.delete(controller);
      }
    }

    function handleSubscription(): void {
      if (active) {
        void synchronizeSnapshot();
      }
    }

    // ==========================================
    // REGISTER EVENT LISTENERS
    // ==========================================

    channel.bind(
      "post-created",
      handlePostEvent
    );

    channel.bind(
      "post-updated",
      handlePostEvent
    );

    channel.bind(
      "pusher:subscription_succeeded",
      handleSubscription
    );

    // ==========================================
    // AUTOMATIC CLEANUP
    // ==========================================

    return () => {
      active = false;

      channel.unbind(
        "post-created",
        handlePostEvent
      );

      channel.unbind(
        "post-updated",
        handlePostEvent
      );

      channel.unbind(
        "pusher:subscription_succeeded",
        handleSubscription
      );

      pendingRequests.forEach(
        (controller) => {
          controller.abort();
        }
      );

      pendingRequests.clear();

      pusher.unsubscribe(CHANNEL_NAME);

      pusher.disconnect();
    };
  }, [onPostsReceived, onSyncError]);
}
