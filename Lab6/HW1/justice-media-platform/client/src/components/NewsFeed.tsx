import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type { User } from "firebase/auth";

import PostCard from "./PostCard";
import PostForm from "./PostForm";

import { usePusher } from "../hooks/usePusher";

import {
  getPosts,
  toggleLike,
} from "../services/posts";

import type {
  Post,
  OptimisticPost,
  OptimisticPostInput,
} from "../types/post";

import "../styles/optimistic.css";

interface NewsFeedProps {
  user: User | null;
}

// ==========================================
// MERGE POSTS WITHOUT DUPLICATES
// ==========================================

function mergePosts(
  currentPosts: Post[],
  incomingPosts: Post[]
): Post[] {
  const postMap = new Map<string, Post>();

  for (const post of currentPosts) {
    postMap.set(post._id, post);
  }

  for (const incoming of incomingPosts) {
    const existing = postMap.get(
      incoming._id
    );

    if (!existing) {
      postMap.set(
        incoming._id,
        incoming
      );

      continue;
    }

    const currentVersion =
      existing.__v ?? 0;

    const incomingVersion =
      incoming.__v ?? 0;

    if (incomingVersion > currentVersion) {
      postMap.set(
        incoming._id,
        incoming
      );
    }
  }

  return Array.from(postMap.values()).sort(
    (a, b) =>
      b.createdAt.localeCompare(a.createdAt) ||
      b._id.localeCompare(a._id)
  );
}

function NewsFeed({
  user,
}: NewsFeedProps) {
  const currentUserId = user?.uid ?? null;

  // ==========================================
  // CONFIRMED POSTS
  // ==========================================

  const [posts, setPosts] =
    useState<Post[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [likeError, setLikeError] =
    useState<string | null>(null);

  const [syncError, setSyncError] =
    useState<string | null>(null);

  const [retryCount, setRetryCount] =
    useState(0);

  // ==========================================
  // OPTIMISTIC POST STATE
  // ==========================================

  const [pendingPost, setPendingPost] =
    useState<OptimisticPost | null>(null);

  const pendingMediaUrl =
    useRef<string | null>(null);

  const publicationPending = useRef(false);
  const hasSnapshot = useRef(false);

  const deferredPosts = useRef(
    new Map<string, Post>()
  );

  // ==========================================
  // OPTIMISTIC LIKE STATE
  // ==========================================

  const [pendingLikes, setPendingLikes] =
    useState<Map<string, boolean>>(
      new Map()
    );

  const likeControllers = useRef(
    new Map<string, AbortController>()
  );

  // ==========================================
  // RECEIVE REAL-TIME POSTS
  // ==========================================

  const handlePostsReceived = useCallback(
    (incomingPosts: Post[], source: "delta" | "snapshot"): void => {
      const immediatePosts: Post[] = [];

      for (const post of incomingPosts) {
        // Delay own events during publication
        if (
          publicationPending.current &&
          post.authorId === currentUserId
        ) {
          const existing =
            deferredPosts.current.get(
              post._id
            );

          if (
            !existing ||
            (post.__v ?? 0) >
              (existing.__v ?? 0)
          ) {
            deferredPosts.current.set(
              post._id,
              post
            );
          }

          continue;
        }

        immediatePosts.push(post);
      }

      if (immediatePosts.length > 0) {
        setPosts((previous) =>
          mergePosts(
            previous,
            immediatePosts
          )
        );
      }

      setSyncError(null);
      if (source === "snapshot") {
        hasSnapshot.current = true;
        setError(null);
        setLoading(false);
      }
    },
    [currentUserId]
  );

  const handleSyncError = useCallback(
    (message: string): void => {
      setSyncError(message);
    },
    []
  );

  // ==========================================
  // PUSHER SUBSCRIPTION
  // ==========================================

  usePusher({
    onPostsReceived: handlePostsReceived,
    onSyncError: handleSyncError,
  });

  // ==========================================
  // INITIAL REST API REQUEST
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts(): Promise<void> {
      try {
        const data = await getPosts(
          controller.signal
        );

        if (!controller.signal.aborted) {
          handlePostsReceived(data, "snapshot");
        }
      } catch (error: unknown) {
        if (controller.signal.aborted || hasSnapshot.current) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load posts."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPosts();

    return () => {
      controller.abort();
    };
  }, [retryCount, handlePostsReceived]);

  // ==========================================
  // CLEANUP
  // ==========================================

  useEffect(() => {
    const controllers = likeControllers.current;

    const deferred = deferredPosts.current;

    return () => {
      controllers.forEach((controller) => {
        controller.abort();
      });

      controllers.clear();

      deferred.clear();

      if (pendingMediaUrl.current) {
        URL.revokeObjectURL(
          pendingMediaUrl.current
        );

        pendingMediaUrl.current = null;
      }
    };
  }, []);

  // ==========================================
  // RELEASE TEMPORARY MEDIA
  // ==========================================

  function releasePendingMedia(): void {
    if (pendingMediaUrl.current) {
      URL.revokeObjectURL(
        pendingMediaUrl.current
      );

      pendingMediaUrl.current = null;
    }
  }

  // ==========================================
  // CREATE OPTIMISTIC POST
  // ==========================================

  function handleOptimisticCreate(
    input: OptimisticPostInput
  ): void {
    if (!user) {
      return;
    }

    publicationPending.current = true;

    releasePendingMedia();

    let mediaUrl = "";

    if (input.file) {
      mediaUrl = URL.createObjectURL(
        input.file
      );

      pendingMediaUrl.current = mediaUrl;
    }

    const timestamp = new Date().toISOString();

    const optimisticPost: OptimisticPost = {
      _id: `temp-${crypto.randomUUID()}`,

      authorId: user.uid,

      authorName:
        user.displayName ?? "User",

      authorAvatar:
        user.photoURL ?? "",

      content: input.content,

      mediaUrl,

      mediaPublicId: "",

      mediaType: input.file
        ? input.file.type.startsWith("video/")
          ? "video"
          : "image"
        : null,

      likes: [],

      createdAt: timestamp,

      updatedAt: timestamp,

      isPending: true,
    };

    setPendingPost(optimisticPost);
  }

  // ==========================================
  // RECONCILE REAL-TIME EVENTS
  // ==========================================

  function finishPublication(
    confirmedPost?: Post
  ): void {
    publicationPending.current = false;

    const receivedPosts = Array.from(
      deferredPosts.current.values()
    );

    deferredPosts.current.clear();

    if (confirmedPost) {
      receivedPosts.push(confirmedPost);
    }

    if (receivedPosts.length > 0) {
      setPosts((previous) =>
        mergePosts(
          previous,
          receivedPosts
        )
      );
    }

    setPendingPost(null);

    releasePendingMedia();
  }

  // ==========================================
  // CONFIRM POST
  // ==========================================

  function handlePostCreated(
    createdPost: Post
  ): void {
    finishPublication(createdPost);
  }

  // ==========================================
  // ROLLBACK FAILED POST
  // ==========================================

  function handlePostFailed(): void {
    finishPublication();
  }

  // ==========================================
  // RETRY LOADING
  // ==========================================

  function handleRetry(): void {
    setLoading(true);

    setError(null);

    setRetryCount(
      (previous) => previous + 1
    );
  }

  // ==========================================
  // OPTIMISTIC LIKE AND UNLIKE
  // ==========================================

  async function handleLike(
    postId: string
  ): Promise<void> {
    if (
      !currentUserId ||
      likeControllers.current.has(postId)
    ) {
      return;
    }

    const currentPost = posts.find(
      (post) => post._id === postId
    );

    if (!currentPost) {
      return;
    }

    const currentlyLiked =
      currentPost.likes.includes(
        currentUserId
      );

    const nextLikedState = !currentlyLiked;

    const controller = new AbortController();

    likeControllers.current.set(
      postId,
      controller
    );

    setLikeError(null);

    setPendingLikes((previous) => {
      const next = new Map(previous);

      next.set(postId, nextLikedState);

      return next;
    });

    try {
      const updatedPost = await toggleLike(
        postId,
        controller.signal
      );

      if (controller.signal.aborted) {
        return;
      }

      setPosts((previous) =>
        mergePosts(
          previous,
          [updatedPost]
        )
      );
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return;
      }

      setLikeError(
        error instanceof Error
          ? error.message
          : "Unable to update like."
      );
    } finally {
      if (!controller.signal.aborted) {
        likeControllers.current.delete(postId);

        setPendingLikes((previous) => {
          const next = new Map(previous);

          next.delete(postId);

          return next;
        });
      }
    }
  }

  // ==========================================
  // DISPLAY OPTIMISTIC LIKE STATE
  // ==========================================

  function getDisplayedPost(
    post: Post
  ): Post {
    const pendingLike =
      pendingLikes.get(post._id);

    if (
      pendingLike === undefined ||
      !currentUserId
    ) {
      return post;
    }

    const otherLikes = post.likes.filter(
      (uid) => uid !== currentUserId
    );

    return {
      ...post,

      likes: pendingLike
        ? [...otherLikes, currentUserId]
        : otherLikes,
    };
  }

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <section
        className="feed-state"
        aria-busy="true"
      >
        <div
          className="spinner"
          aria-hidden="true"
        />

        <p role="status">
          Loading posts...
        </p>
      </section>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error) {
    return (
      <section className="feed-state">
        <p
          className="error-message"
          role="alert"
        >
          {error}
        </p>

        <button
          type="button"
          className="retry-button"
          onClick={handleRetry}
        >
          Try again
        </button>
      </section>
    );
  }

  const displayedCount =
    posts.length + (pendingPost ? 1 : 0);

  // ==========================================
  // NEWSFEED
  // ==========================================

  return (
    <section
      className="newsfeed"
      aria-labelledby="feed-heading"
    >
      {user && (
        <PostForm
          onOptimisticCreate={
            handleOptimisticCreate
          }
          onPostCreated={handlePostCreated}
          onPostFailed={handlePostFailed}
        />
      )}

      <div className="feed-heading">
        <h2 id="feed-heading">
          Latest posts
        </h2>

        <span className="post-count">
          {displayedCount}{" "}
          {displayedCount === 1
            ? "post"
            : "posts"}
        </span>
      </div>

      {syncError && (
        <p
          className="error-message"
          role="status"
        >
          {syncError}
        </p>
      )}

      {likeError && (
        <p
          className="error-message"
          role="alert"
        >
          {likeError}
        </p>
      )}

      {pendingPost && (
        <PostCard
          key={pendingPost._id}
          post={pendingPost}
          currentUserId={currentUserId}
          isLiking={false}
          isPending={true}
          onLike={handleLike}
        />
      )}

      {posts.length === 0 &&
        !pendingPost && (
          <div className="feed-state">
            <h3>No posts yet</h3>

            <p>
              New posts will appear here.
            </p>
          </div>
        )}

      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={getDisplayedPost(post)}
          currentUserId={currentUserId}
          isLiking={
            pendingLikes.has(post._id)
          }
          onLike={handleLike}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
