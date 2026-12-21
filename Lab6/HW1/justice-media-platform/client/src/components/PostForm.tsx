import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { createPost } from "../services/posts";

import { uploadMedia } from "../services/upload";

import {
  ACCEPTED_MEDIA_TYPES,
  MAX_CONTENT_LENGTH,
  mediaFileSchema,
  postFormSchema,
} from "../schemas/post.schema";

import type {
  Post,
  CreatePostInput,
  OptimisticPostInput,
} from "../types/post";

import type {
  UploadedMedia,
} from "../types/upload";

import "../styles/post-form.css";

interface PostFormProps {
  onOptimisticCreate: (
    input: OptimisticPostInput
  ) => void;

  onPostCreated: (post: Post) => void;

  onPostFailed: () => void;
}

type SubmitStage =
  | "idle"
  | "uploading"
  | "publishing";

function PostForm({
  onOptimisticCreate,
  onPostCreated,
  onPostFailed,
}: PostFormProps) {
  const [content, setContent] = useState("");

  const [file, setFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] =
    useState<string | null>(null);

  const [progress, setProgress] = useState(0);

  const [stage, setStage] =
    useState<SubmitStage>("idle");

  const [error, setError] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState<string | null>(null);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const controllerRef =
    useRef<AbortController | null>(null);

  const uploadedMediaRef =
    useRef<UploadedMedia | null>(null);

  const isSubmitting = stage !== "idle";

  // ==========================================
  // MEDIA PREVIEW
  // ==========================================

  useEffect(() => {
    if (!previewUrl) {
      return;
    }

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // ==========================================
  // REQUEST CLEANUP
  // ==========================================

  useEffect(() => {
    return () => {
      const controller = controllerRef.current;

      controllerRef.current = null;

      controller?.abort();
    };
  }, []);

  // ==========================================
  // SELECT MEDIA
  // ==========================================

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ): void {
    const selectedFile =
      event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setError(null);
    setMessage(null);

    const validation =
      mediaFileSchema.safeParse(selectedFile);

    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ??
          "Invalid media file."
      );

      event.target.value = "";

      return;
    }

    uploadedMediaRef.current = null;

    setPreviewUrl(URL.createObjectURL(selectedFile));

    setFile(selectedFile);

    setProgress(0);
  }

  // ==========================================
  // REMOVE MEDIA
  // ==========================================

  function removeMedia(): void {
    uploadedMediaRef.current = null;

    setFile(null);

    setPreviewUrl(null);

    setProgress(0);

    setError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // ==========================================
  // CANCEL UPLOAD
  // ==========================================

  function cancelUpload(): void {
    if (stage === "uploading") {
      controllerRef.current?.abort();
    }
  }

  // ==========================================
  // SUBMIT POST
  // ==========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();

    if (controllerRef.current) {
      return;
    }

    setError(null);
    setMessage(null);

    const validation =
      postFormSchema.safeParse({
        content,
        file,
      });

    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ??
          "Invalid post."
      );

      return;
    }

    const controller = new AbortController();

    controllerRef.current = controller;

    try {
      // Display temporary post immediately
      onOptimisticCreate({
        content: validation.data.content,
        file: validation.data.file,
      });

      const input: CreatePostInput = {
        content: validation.data.content,
      };

      // Upload selected media
      if (validation.data.file) {
        let media = uploadedMediaRef.current;

        if (!media) {
          setStage("uploading");

          setProgress(0);

          media = await uploadMedia(
            validation.data.file,

            (percentage) => {
              if (!controller.signal.aborted) {
                setProgress(percentage);
              }
            },

            controller.signal
          );

          controller.signal.throwIfAborted();

          uploadedMediaRef.current = media;
        }

        input.mediaUrl = media.mediaUrl;

        input.mediaPublicId = media.mediaPublicId;

        input.mediaType = media.mediaType;
      }

      controller.signal.throwIfAborted();

      // Publish to backend
      setStage("publishing");

      const createdPost = await createPost(
        input,
        controller.signal
      );

      if (controller.signal.aborted) {
        return;
      }

      // Replace temporary post
      onPostCreated(createdPost);

      // Reset form after successful publication
      setContent("");

      removeMedia();

      setMessage(
        "Post published successfully."
      );
    } catch (error: unknown) {
      if (controllerRef.current !== controller) {
        return;
      }

      // Roll back temporary post
      onPostFailed();

      if (controller.signal.aborted) {
        setMessage("Upload cancelled.");
      } else {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to publish post."
        );
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;

        setStage("idle");

        setProgress(0);
      }
    }
  }

  // ==========================================
  // BUTTON LABEL
  // ==========================================

  function getSubmitLabel(): string {
    if (stage === "uploading") {
      return "Uploading...";
    }

    if (stage === "publishing") {
      return "Publishing...";
    }

    return "Publish";
  }

  return (
    <section
      className="post-form-card"
      aria-labelledby="create-post-heading"
    >
      <h2 id="create-post-heading">
        Create a post
      </h2>

      <form
        className="post-form"
        onSubmit={handleSubmit}
      >
        <div className="post-input-group">
          <label
            htmlFor="post-content"
            className="post-input-label"
          >
            Post content
          </label>

          <textarea
            id="post-content"
            className="post-textarea"
            placeholder="Share an update with the community..."
            rows={4}
            value={content}
            maxLength={MAX_CONTENT_LENGTH}
            disabled={isSubmitting}
            aria-describedby="content-counter"
            onChange={(event) => {
              setContent(event.target.value);
              setError(null);
              setMessage(null);
            }}
          />

          <span
            id="content-counter"
            className="character-counter"
          >
            {content.length} /{" "}
            {MAX_CONTENT_LENGTH}
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_MEDIA_TYPES.join(",")}
          onChange={handleFileChange}
          disabled={isSubmitting}
          hidden
        />

        {file && previewUrl && (
          <div className="media-preview">
            {file.type.startsWith("image/") ? (
              <img
                className="preview-image"
                src={previewUrl}
                alt={`Preview of ${file.name}`}
              />
            ) : (
              <video
                className="preview-video"
                src={previewUrl}
                controls
                playsInline
                preload="metadata"
                aria-label={`Preview of ${file.name}`}
              />
            )}

            <div className="preview-information">
              <div className="file-information">
                <span className="file-name">
                  {file.name}
                </span>

                <span className="file-size">
                  {(
                    file.size /
                    (1024 * 1024)
                  ).toFixed(2)}{" "}
                  MB
                </span>
              </div>

              <button
                type="button"
                className="remove-media-button"
                onClick={removeMedia}
                disabled={isSubmitting}
              >
                Remove
              </button>
            </div>
          </div>
        )}

        {stage === "uploading" && (
          <div className="upload-progress">
            <div className="progress-header">
              <label htmlFor="media-progress">
                {progress === 100
                  ? "Processing media..."
                  : "Uploading media..."}
              </label>

              <span>{progress}%</span>
            </div>

            <progress
              id="media-progress"
              className="progress-bar"
              value={progress}
              max={100}
            >
              {progress}%
            </progress>

            <button
              type="button"
              className="cancel-upload-button"
              onClick={cancelUpload}
            >
              Cancel upload
            </button>
          </div>
        )}

        {stage === "publishing" && (
          <p
            className="publishing-status"
            role="status"
          >
            Publishing your post...
          </p>
        )}

        {error && (
          <p
            className="error-message"
            role="alert"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            className="post-form-message"
            role="status"
          >
            {message}
          </p>
        )}

        <div className="post-form-actions">
          <button
            type="button"
            className="select-media-button"
            disabled={isSubmitting}
            onClick={() => {
              fileInputRef.current?.click();
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="2"
              />

              <circle
                cx="8.5"
                cy="8.5"
                r="1.5"
              />

              <path d="M21 15l-5-5L5 21" />
            </svg>

            {file
              ? "Change media"
              : "Photo / Video"}
          </button>

          <button
            type="submit"
            className="publish-button"
            disabled={
              isSubmitting ||
              (!content.trim() && !file)
            }
          >
            {getSubmitLabel()}
          </button>
        </div>

        <p className="media-help">
          Images up to 10 MB. Videos up to 50 MB.
        </p>
      </form>
    </section>
  );
}

export default PostForm;
