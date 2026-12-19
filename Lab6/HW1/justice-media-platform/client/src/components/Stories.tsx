import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { stories } from "../data/stories";

import "../styles/stories.css";

function Stories() {
  const carouselRef =
    useRef<HTMLDivElement>(null);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const openerRef =
    useRef<HTMLButtonElement | null>(null);

  const [activeIndex, setActiveIndex] =
    useState<number | null>(null);

  const [canScrollLeft, setCanScrollLeft] =
    useState(false);

  const [canScrollRight, setCanScrollRight] =
    useState(false);

  const activeStory =
    activeIndex !== null
      ? stories[activeIndex]
      : undefined;

  // ==========================================
  // CAROUSEL SCROLL STATE
  // ==========================================

  function updateScrollState(): void {
    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    const {
      scrollLeft,
      scrollWidth,
      clientWidth,
    } = carousel;

    setCanScrollLeft(scrollLeft > 1);

    setCanScrollRight(
      scrollLeft + clientWidth < scrollWidth - 1
    );
  }

  useEffect(() => {
    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    updateScrollState();

    const observer = new ResizeObserver(() => {
      updateScrollState();
    });

    observer.observe(carousel);

    return () => {
      observer.disconnect();
    };
  }, []);

  // ==========================================
  // STORY VIEWER
  // ==========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (activeIndex !== null && !dialog.open) {
      dialog.showModal();
    }

    if (activeIndex === null && dialog.open) {
      dialog.close();
    }
  }, [activeIndex]);

  // ==========================================
  // CAROUSEL NAVIGATION
  // ==========================================

  function scrollCarousel(
    direction: "left" | "right"
  ): void {
    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    const distance = carousel.clientWidth * 0.8;

    carousel.scrollBy({
      left:
        direction === "left"
          ? -distance
          : distance,

      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth",
    });
  }

  // ==========================================
  // OPEN AND CLOSE STORY
  // ==========================================

  function openStory(
    index: number,
    button: HTMLButtonElement
  ): void {
    openerRef.current = button;

    setActiveIndex(index);
  }

  function closeStory(): void {
    dialogRef.current?.close();
  }

  function handleDialogClose(): void {
    setActiveIndex(null);

    openerRef.current?.focus();

    openerRef.current = null;
  }

  // ==========================================
  // STORY NAVIGATION
  // ==========================================

  function previousStory(): void {
    setActiveIndex((current) => {
      if (current === null) {
        return null;
      }

      return (
        (current - 1 + stories.length) %
        stories.length
      );
    });
  }

  function nextStory(): void {
    setActiveIndex((current) => {
      if (current === null) {
        return null;
      }

      return (current + 1) % stories.length;
    });
  }

  // ==========================================
  // KEYBOARD NAVIGATION
  // ==========================================

  function handleStoryKeyDown(
    event: KeyboardEvent<HTMLDialogElement>
  ): void {
    if (event.key === "ArrowLeft") {
      event.preventDefault();

      previousStory();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();

      nextStory();
    }
  }

  function handleCardKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ): void {
    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    const buttons =
      carousel.querySelectorAll<HTMLButtonElement>(
        ".story-card"
      );

    let nextIndex = index;

    switch (event.key) {
      case "ArrowLeft":
        nextIndex = Math.max(0, index - 1);
        break;

      case "ArrowRight":
        nextIndex = Math.min(
          stories.length - 1,
          index + 1
        );
        break;

      case "Home":
        nextIndex = 0;
        break;

      case "End":
        nextIndex = stories.length - 1;
        break;

      default:
        return;
    }

    event.preventDefault();

    buttons[nextIndex]?.focus();
  }

  if (stories.length === 0) {
    return null;
  }

  return (
    <section
      className="stories-section"
      aria-labelledby="stories-heading"
      aria-roledescription="carousel"
    >
      {/* Section header */}
      <div className="stories-header">
        <h2 id="stories-heading">
          Incident Stories
        </h2>

        <div className="stories-controls">
          <button
            type="button"
            className="story-scroll-button"
            aria-label="Scroll to previous stories"
            aria-controls="stories-carousel"
            disabled={!canScrollLeft}
            onClick={() => scrollCarousel("left")}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            className="story-scroll-button"
            aria-label="Scroll to next stories"
            aria-controls="stories-carousel"
            disabled={!canScrollRight}
            onClick={() => scrollCarousel("right")}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Horizontal carousel */}
      <div
        id="stories-carousel"
        className="stories-carousel"
        ref={carouselRef}
        onScroll={updateScrollState}
      >
        {stories.map((story, index) => (
          <button
            key={story._id}
            type="button"
            className="story-card"
            style={{
              background: story.background,
            }}
            aria-label={
              `Open story ${index + 1} of ` +
              `${stories.length}: ${story.title}`
            }
            aria-haspopup="dialog"
            onClick={(event) =>
              openStory(index, event.currentTarget)
            }
            onKeyDown={(event) =>
              handleCardKeyDown(event, index)
            }
          >
            <span
              className="story-decoration"
              aria-hidden="true"
            />

            <span
              className="story-number"
              aria-hidden="true"
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <span className="story-card-content">
              <span className="story-category">
                {story.category}
              </span>

              <span className="story-title">
                {story.title}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Story viewer */}
      <dialog
        ref={dialogRef}
        className="story-dialog"
        aria-labelledby="story-viewer-title"
        aria-describedby="story-viewer-description"
        onClose={handleDialogClose}
        onKeyDown={handleStoryKeyDown}
      >
        {activeStory && activeIndex !== null && (
          <div
            className="story-viewer"
            style={{
              background: activeStory.background,
            }}
          >
            {/* Position indicators */}
            <div
              className="story-progress"
              aria-hidden="true"
            >
              {stories.map((story, index) => (
                <span
                  key={story._id}
                  className={
                    index === activeIndex
                      ? "story-progress-item active"
                      : "story-progress-item"
                  }
                />
              ))}
            </div>

            {/* Viewer header */}
            <div className="story-viewer-header">
              <span className="story-position">
                {activeIndex + 1} / {stories.length}
              </span>

              <button
                type="button"
                className="story-close-button"
                aria-label="Close story"
                onClick={closeStory}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Story content */}
            <div
              className="story-viewer-content"
              aria-live="polite"
              aria-atomic="true"
            >
              <span className="viewer-category">
                {activeStory.category}
              </span>

              <h2 id="story-viewer-title">
                {activeStory.title}
              </h2>

              <p id="story-viewer-description">
                {activeStory.description}
              </p>
            </div>

            {/* Viewer navigation */}
            <div className="story-viewer-actions">
              <button
                type="button"
                className="story-navigation-button"
                onClick={previousStory}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>

                Previous
              </button>

              <button
                type="button"
                className="story-navigation-button"
                onClick={nextStory}
              >
                Next

                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

export default Stories;
