import type { Appeal } from "../types";

export type ConsentDecision =
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | "BUSY";

interface ConsentRequest {
  readonly id: string;
  readonly appeal: Readonly<Appeal>;
}

interface PendingConsent {
  request: ConsentRequest;
  finish: (decision: ConsentDecision) => void;
}

let pending: PendingConsent | null = null;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPendingConsent(): ConsentRequest | null {
  return pending?.request ?? null;
}

export function requestConsent(
  appeal: Readonly<Appeal>,
  signal?: AbortSignal
): Promise<ConsentDecision> {
  if (signal?.aborted) {
    return Promise.resolve("CANCELLED");
  }

  if (pending) {
    return Promise.resolve("BUSY");
  }

  const request: ConsentRequest = Object.freeze({
    id: crypto.randomUUID(),
    appeal: Object.freeze({ ...appeal }),
  });

  return new Promise((resolve) => {
    function finish(decision: ConsentDecision): void {
      if (pending?.request.id !== request.id) {
        return;
      }

      signal?.removeEventListener("abort", handleAbort);
      pending = null;
      resolve(decision);
      notifyListeners();
    }

    function handleAbort(): void {
      finish("CANCELLED");
    }

    pending = { request, finish };
    signal?.addEventListener("abort", handleAbort, { once: true });
    if (signal?.aborted) {
      handleAbort();
      return;
    }

    notifyListeners();
  });
}

export function resolveConsent(
  requestId: string,
  decision: "APPROVED" | "REJECTED",
  event: Event
): void {
  if (event instanceof Event && event.isTrusted && pending?.request.id === requestId) {
    pending.finish(decision);
  }
}

export function cancelPendingConsent(): void {
  pending?.finish("CANCELLED");
}
