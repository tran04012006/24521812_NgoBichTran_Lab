function canRegister(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    "registerTool" in value &&
    typeof value.registerTool === "function"
  );
}

export function detectWebMCP() {
  if (typeof window !== "undefined" && "toolManager" in window && canRegister(window.toolManager)) {
    return "window.toolManager";
  }
  if (typeof document !== "undefined" && "modelContext" in document && canRegister(document.modelContext)) {
    return "document.modelContext";
  }
  if (typeof navigator !== "undefined" && "modelContext" in navigator && canRegister(navigator.modelContext)) {
    return "navigator.modelContext";
  }
  return null;
}
