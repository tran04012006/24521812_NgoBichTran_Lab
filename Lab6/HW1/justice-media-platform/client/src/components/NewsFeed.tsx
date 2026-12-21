import {
  useEffect,
  useRef,
  useState,
} from "react";

import type { User } from "firebase/auth";

import PostCard from "./PostCard";
import PostForm from "./PostForm";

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

  const [retryCount, setRetryCount] =
    useState(0);

  // ==========================================
  // OPTIMISTIC POST STATE
  // ==========================================

  const [pendingPost, setPendingPost] =
    useState<OptimisticPost | null>(null);

  const pendingMediaUrl =
    useRef<string | null>(null);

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
  // RETRIEVE POSTS
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts(): Promise<void> {
      try {
        const data = await getPosts(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setPosts(data);
          setError(null);
        }
      } catch (error: unknown) {
        if (controller.signal.aborted) {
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
  }, [retryCount]);

  // ==========================================
  // CLEAN UP REQUESTS AND MEDIA URLS
  // ==========================================

  useEffect(() => {
    const controllers = likeControllers.current;

    return () => {
      controllers.forEach((controller) => {
        controller.abort();
      });

      controllers.clear();

      if (pendingMediaUrl.current) {
        URL.revokeObjectURL(
          pendingMediaUrl.current
        );

        pendingMediaUrl.current = null;
      }
    };
  }, []);

  // ==========================================
  // RELEASE TEMPORARY MEDIA URL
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
  // CREATE TEMPORARY POST
  // ==========================================

  function handleOptimisticCreate(
    input: OptimisticPostInput
  ): void {
    if (!user) {
      return;
    }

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
  // CONFIRM SUCCESSFUL POST
  // ==========================================

  function handlePostCreated(
    createdPost: Post
  ): void {
    setPosts((previousPosts) => {
      const remainingPosts =
        previousPosts.filter(
          (post) =>
            post._id !== createdPost._id
        );

      return [
        createdPost,
        ...remainingPosts,
      ];
    });

    setPendingPost(null);

    releasePendingMedia();
  }

  // ==========================================
  // ROLLBACK FAILED POST
  // ==========================================

  function handlePostFailed(): void {
    setPendingPost(null);

    releasePendingMedia();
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

    // Display optimistic Like immediately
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

      // Reconcile with confirmed server data
      setPosts((previousPosts) =>
        previousPosts.map((post) =>
          post._id === postId
            ? updatedPost
            : post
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

        // Remove optimistic Like state
        // Failure restores the confirmed state
        setPendingLikes((previous) => {
          const next = new Map(previous);

          next.delete(postId);

          return next;
        });
      }
    }
  }

  // ==========================================
  // CALCULATE DISPLAYED LIKE STATE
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

  // ==========================================
  // DISPLAYED POST COUNT
  // ==========================================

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

      {likeError && (
        <p
          className="error-message"
          role="alert"
        >
          {likeError}
        </p>
      )}

      {/* Optimistic post */}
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

      {/* Empty state */}
      {posts.length === 0 &&
        !pendingPost && (
          <div className="feed-state">
            <h3>No posts yet</h3>

            <p>
              New posts will appear here.
            </p>
          </div>
        )}

      {/* Confirmed posts */}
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
