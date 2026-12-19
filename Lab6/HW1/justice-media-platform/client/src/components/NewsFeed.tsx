import {
  useEffect,
  useRef,
  useState,
} from "react";

import PostCard from "./PostCard";
import PostForm from "./PostForm";

import {
  getPosts,
  toggleLike,
} from "../services/posts";

import type { Post } from "../types/post";

interface NewsFeedProps {
  currentUserId: string | null;
}

function NewsFeed({
  currentUserId,
}: NewsFeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<
    string | null
  >(null);

  const [likeError, setLikeError] = useState<
    string | null
  >(null);

  const [pendingLikes, setPendingLikes] =
    useState<Set<string>>(new Set());

  const [retryCount, setRetryCount] =
    useState(0);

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
  // CLEAN UP LIKE REQUESTS
  // ==========================================

  useEffect(() => {
    const controllers = likeControllers.current;

    return () => {
      controllers.forEach((controller) => {
        controller.abort();
      });

      controllers.clear();
    };
  }, []);

  // ==========================================
  // CREATE POST
  // ==========================================

  function handlePostCreated(
    createdPost: Post
  ): void {
    setPosts((previousPosts) => {
      const remainingPosts =
        previousPosts.filter(
          (post) => post._id !== createdPost._id
        );

      return [
        createdPost,
        ...remainingPosts,
      ];
    });
  }

  // ==========================================
  // RETRY LOADING
  // ==========================================

  function handleRetry(): void {
    setLoading(true);
    setError(null);
    setRetryCount((previous) => previous + 1);
  }

  // ==========================================
  // LIKE AND UNLIKE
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

    const controller = new AbortController();

    likeControllers.current.set(
      postId,
      controller
    );

    setLikeError(null);

    setPendingLikes((previous) => {
      const next = new Set(previous);

      next.add(postId);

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

        setPendingLikes((previous) => {
          const next = new Set(previous);

          next.delete(postId);

          return next;
        });
      }
    }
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
  // NEWSFEED
  // ==========================================

  return (
    <section
      className="newsfeed"
      aria-labelledby="feed-heading"
    >
      {/* Create Post */}
      {currentUserId && (
        <PostForm
          onPostCreated={handlePostCreated}
        />
      )}

      {/* Feed heading */}
      <div className="feed-heading">
        <h2 id="feed-heading">
          Latest posts
        </h2>

        <span className="post-count">
          {posts.length}{" "}
          {posts.length === 1 ? "post" : "posts"}
        </span>
      </div>

      {/* Like error */}
      {likeError && (
        <p
          className="error-message"
          role="alert"
        >
          {likeError}
        </p>
      )}

      {/* Post list */}
      {posts.length === 0 ? (
        <div className="feed-state">
          <h3>No posts yet</h3>

          <p>
            New posts will appear here.
          </p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            currentUserId={currentUserId}
            isLiking={pendingLikes.has(post._id)}
            onLike={handleLike}
          />
        ))
      )}
    </section>
  );
}

export default NewsFeed;
