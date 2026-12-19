import { env } from "../config/env";

import { getIdToken } from "./auth";

import {
  mediaFileSchema,
} from "../schemas/post.schema";

import type {
  SignedUploadData,
  SignedUploadResponse,
  UploadedMedia,
  UploadResourceType,
  CloudinaryUploadResponse,
} from "../types/upload";

// ==========================================
// REQUEST SIGNED UPLOAD PARAMETERS
// ==========================================

async function requestUploadSignature(
  resourceType: UploadResourceType,
  signal: AbortSignal
): Promise<SignedUploadData> {
  const token = await getIdToken();

  signal.throwIfAborted();

  const response = await fetch(
    `${env.VITE_API_URL}/media/sign`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        resourceType,
      }),

      signal,
    }
  );

  if (response.status === 401) {
    throw new Error("Please sign in again.");
  }

  if (response.status === 503) {
    throw new Error("Media uploads are not configured yet.");
  }

  if (!response.ok) {
    throw new Error(
      "Unable to obtain an upload signature."
    );
  }

  const result: SignedUploadResponse =
    await response.json();

  const signed = result.data;
  if (
    !result.success ||
    !signed ||
    !/^[\w-]+$/.test(signed.cloudName) ||
    signed.resourceType !== resourceType ||
    signed.overwrite !== "false" ||
    signed.uploadUrl !==
      `https://api.cloudinary.com/v1_1/${signed.cloudName}/${resourceType}/upload`
  ) {
    throw new Error("Invalid upload destination.");
  }

  return signed;
}

// ==========================================
// DIRECT CLOUDINARY UPLOAD
// ==========================================

function uploadToCloudinary(
  file: File,
  signedData: SignedUploadData,
  onProgress: (percentage: number) => void,
  signal: AbortSignal
): Promise<UploadedMedia> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    const formData = new FormData();

    formData.append("file", file);

    formData.append(
      "api_key",
      signedData.apiKey
    );

    formData.append(
      "timestamp",
      String(signedData.timestamp)
    );

    formData.append(
      "signature",
      signedData.signature
    );

    formData.append(
      "public_id",
      signedData.publicId
    );

    formData.append(
      "overwrite",
      signedData.overwrite
    );

    function handleAbort(): void {
      xhr.abort();
    }

    function cleanup(): void {
      signal.removeEventListener(
        "abort",
        handleAbort
      );
    }

    if (signal.aborted) {
      reject(
        new DOMException(
          "Upload cancelled.",
          "AbortError"
        )
      );

      return;
    }

    xhr.upload.addEventListener(
      "progress",
      (event) => {
        if (event.lengthComputable && event.total > 0) {
          const percentage = Math.floor(
            (event.loaded / event.total) * 100
          );

          onProgress(
            Math.min(100, percentage)
          );
        }
      }
    );

    xhr.onload = () => {
      cleanup();

      if (
        xhr.status < 200 ||
        xhr.status >= 300
      ) {
        reject(
          new Error("Cloudinary upload failed.")
        );

        return;
      }

      try {
        const result: CloudinaryUploadResponse =
          JSON.parse(xhr.responseText);

        if (
          typeof result.secure_url !== "string" ||
          !result.secure_url.startsWith(
            `https://res.cloudinary.com/${signedData.cloudName}/`
          ) ||
          result.existing === true ||
          result.public_id !==
            signedData.publicId ||
          result.resource_type !==
            signedData.resourceType
        ) {
          reject(
            new Error(
              "Invalid Cloudinary response."
            )
          );

          return;
        }

        onProgress(100);

        resolve({
          mediaUrl: result.secure_url,

          mediaPublicId: result.public_id,

          mediaType: result.resource_type,
        });
      } catch {
        reject(
          new Error(
            "Unable to process upload response."
          )
        );
      }
    };

    xhr.onerror = () => {
      cleanup();

      reject(
        new Error(
          "Network error during media upload."
        )
      );
    };

    xhr.onabort = () => {
      cleanup();

      reject(
        new DOMException(
          "Upload cancelled.",
          "AbortError"
        )
      );
    };

    xhr.ontimeout = () => {
      cleanup();

      reject(
        new Error(
          "Upload timed out. Please try again."
        )
      );
    };

    signal.addEventListener(
      "abort",
      handleAbort,
      { once: true }
    );

    try {
      xhr.open(
        "POST",
        signedData.uploadUrl
      );

      xhr.timeout = 180000;

      xhr.send(formData);
    } catch (error) {
      cleanup();

      reject(error);
    }
  });
}

// ==========================================
// PUBLIC UPLOAD FUNCTION
// ==========================================

export async function uploadMedia(
  file: File,
  onProgress: (percentage: number) => void,
  signal: AbortSignal
): Promise<UploadedMedia> {
  mediaFileSchema.parse(file);

  const resourceType: UploadResourceType =
    file.type.startsWith("video/")
      ? "video"
      : "image";

  onProgress(0);

  const signedData =
    await requestUploadSignature(
      resourceType,
      signal
    );

  signal.throwIfAborted();

  return uploadToCloudinary(
    file,
    signedData,
    onProgress,
    signal
  );
}
