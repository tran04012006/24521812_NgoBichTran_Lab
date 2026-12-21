import type { Post } from "../types/post";

interface PostCardProps {
  post: Post;

  currentUserId: string | null;

  isLiking: boolean;

  isPending?: boolean;

  onLike: (postId: string) => Promise<void>;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function PostCard({
  post,
  currentUserId,
  isLiking,
  isPending = false,
  onLike,
}: PostCardProps) {
  const isLiked =
    currentUserId !== null &&
    post.likes.includes(currentUserId);

  const likesCount = post.likes.length;

  const authorInitial =
    post.authorName.charAt(0).toUpperCase() || "U";

  return (
    <article
      className={
        isPending
          ? "post-card optimistic-post"
          : "post-card"
      }
      aria-labelledby={`author-${post._id}`}
    >
      <header className="post-header">
        {post.authorAvatar ? (
          <img
            className="post-avatar"
            src={post.authorAvatar}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className="avatar-placeholder"
            aria-hidden="true"
          >
            {authorInitial}
          </div>
        )}

        <div className="post-author-info">
          <h3
            className="post-author"
            id={`author-${post._id}`}
          >
            {post.authorName}
          </h3>

          {isPending ? (
            <span
              className="pending-post-status"
              role="status"
            >
              <span
                className="pending-spinner"
                aria-hidden="true"
              />

              Publishing...
            </span>
          ) : (
            <time
              className="post-time"
              dateTime={post.createdAt}
            >
              {formatDate(post.createdAt)}
            </time>
          )}
        </div>
      </header>

      {post.content && (
        <div className="post-content">
          <p>{post.content}</p>
        </div>
      )}

      {post.mediaType === "image" &&
        post.mediaUrl && (
          <div className="post-media">
            <img
              className="post-image"
              src={post.mediaUrl}
              alt={
                post.content ||
                `Image shared by ${post.authorName}`
              }
              loading="lazy"
            />
          </div>
        )}

      {post.mediaType === "video" &&
        post.mediaUrl && (
          <div className="post-media">
            <video
              className="post-video"
              controls
              playsInline
              preload="metadata"
              aria-label={
                `Video shared by ${post.authorName}`
              }
            >
              <source src={post.mediaUrl} />

              Your browser does not support video playback.
            </video>
          </div>
        )}

      <div className="post-statistics">
        <span aria-live="polite">
          {likesCount}{" "}
          {likesCount === 1 ? "like" : "likes"}
        </span>
      </div>

      <footer className="post-actions">
        <button
          type="button"
          className={
            isLiked
              ? "like-button liked"
              : "like-button"
          }
          aria-label="Like"
          aria-pressed={isLiked}
          aria-busy={isLiking}
          disabled={
            !currentUserId ||
            isLiking ||
            isPending
          }
          onClick={() => {
            void onLike(post._id);
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill={isLiked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0
              L12 5.67l-1.06-1.06a5.5 5.5 0 0
              0-7.78 7.78l1.06 1.06L12 21.23
              l7.78-7.78 1.06-1.06a5.5 5.5
              0 0 0 0-7.78z"
            />
          </svg>

          <span>Like</span>
        </button>

        {isLiking && (
          <span
            className="pending-like-status"
            role="status"
          >
            Saving...
          </span>
        )}

        {!currentUserId && (
          <span className="login-hint">
            Sign in to like this post.
          </span>
        )}
      </footer>
    </article>
  );
}

export default PostCard;
