import { useEffect, useRef, useSyncExternalStore } from "react";

import {
  cancelPendingConsent,
  getPendingConsent,
  resolveConsent,
  subscribeConsent,
} from "../store/consentStore";

import "./ConsentModal.css";

function ConsentModal() {
  const request = useSyncExternalStore(
    subscribeConsent,
    getPendingConsent,
    () => null
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (request && dialog && !dialog.open) {
      dialog.showModal();
    } else if (!request && dialog?.open) {
      dialog.close();
    }
  }, [request]);

  useEffect(() => cancelPendingConsent, []);

  return (
    <dialog
      ref={dialogRef}
      className="consent-dialog"
      aria-labelledby="consent-title"
      onCancel={(event) => {
        event.preventDefault();
        if (request) {
          resolveConsent(request.id, "REJECTED", event.nativeEvent);
        }
      }}
    >
      {request && (
        <>
          <div className="consent-header">
            <h2 id="consent-title">User Approval Required</h2>
            <p>Review the community appeal before saving it.</p>
          </div>

          <div className="consent-details">
            <div>
              <span>Tool</span>
              <strong>draftCommunityAppeal</strong>
            </div>
            <div>
              <span>Case ID</span>
              <strong>{request.appeal.caseId}</strong>
            </div>
          </div>

          <div className="consent-preview" tabIndex={0} aria-label="Appeal preview">
            <h3>{request.appeal.title}</h3>
            <p>{request.appeal.content}</p>
          </div>

          <p className="consent-warning">
            Approval saves this draft in your browser.
          </p>

          <div className="consent-actions">
            <button
              autoFocus
              type="button"
              className="consent-reject"
              onClick={(event) => resolveConsent(request.id, "REJECTED", event.nativeEvent)}
            >
              Reject
            </button>
            <button
              type="button"
              className="consent-approve"
              onClick={(event) => resolveConsent(request.id, "APPROVED", event.nativeEvent)}
            >
              Approve &amp; Save
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}

export default ConsentModal;
