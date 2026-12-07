export default function EndorseButton({ count, endorsement, onEndorse }) {
  const pending = endorsement?.status === "pending";
  const endorsed = endorsement?.status === "endorsed";

  return (
    <div className="endorsement-section">
      <div className="endorsement-controls">
        <button
          type="button"
          className="endorse-button"
          aria-pressed={endorsed}
          aria-busy={pending}
          disabled={pending || endorsed}
          onClick={onEndorse}
        >
          Endorse
        </button>
        <span className="endorsement-count">
          {count} {count === 1 ? "endorsement" : "endorsements"}
        </span>
      </div>
      <p className="endorsement-message" role="status">
        {pending ? "Submitting endorsement..." : endorsement?.message}
      </p>
    </div>
  );
}
