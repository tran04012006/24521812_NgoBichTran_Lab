import { useEffect, useRef, useState } from "react";
import { uploadMedia } from "../services/media";

export default function MediaUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function upload() {
    if (!file || busy) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    try {
      const media = await uploadMedia(file, controller.signal);
      setUrl(media.mediaUrl);
      setFile(null);
      if (input.current) input.current.value = "";
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof Error && err.name === "Error"
          ? err.message
          : "Upload failed. Check your connection and try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="media-upload">
      <label htmlFor="media-file">Image or video</label>
      <input
        ref={input}
        id="media-file"
        type="file"
        accept="image/*,video/*"
        disabled={busy}
        onChange={(event) => {
          setFile(event.target.files?.[0] ?? null);
          setError("");
          setUrl("");
        }}
      />
      <button type="button" className="login-button" onClick={upload} disabled={!file || busy}>
        {busy ? "Uploading…" : "Upload"}
      </button>
      {error && <p role="alert" className="error-message">{error}</p>}
      {url && (
        <p role="status">
          Upload complete. <a href={url} target="_blank" rel="noreferrer">View file</a>
        </p>
      )}
    </div>
  );
}
