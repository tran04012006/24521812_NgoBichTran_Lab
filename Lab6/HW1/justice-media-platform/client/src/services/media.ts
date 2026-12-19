import { z } from "zod";
import { env } from "../config/env";
import { getIdToken } from "./auth";

const signedUpload = z.object({
  signature: z.string().min(1),
  timestamp: z.number().int().positive(),
  publicId: z.string().min(1),
  overwrite: z.literal("false"),
  apiKey: z.string().min(1),
  cloudName: z.string().regex(/^[\w-]+$/),
  resourceType: z.enum(["image", "video"]),
  uploadUrl: z.string().url(),
});

export async function uploadMedia(file: File, signal: AbortSignal) {
  const resourceType = file.type.split("/")[0];
  if (!file.size || (resourceType !== "image" && resourceType !== "video")) {
    throw new Error("Choose a non-empty image or video.");
  }

  const token = await getIdToken();
  const response = await fetch(`${env.VITE_API_URL}/media/sign`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ resourceType }),
    signal,
  });
  if (response.status === 401) throw new Error("Please sign in again.");
  if (response.status === 503) throw new Error("Media uploads are not configured yet.");
  if (!response.ok) throw new Error("Could not authorize this upload.");

  const signed = signedUpload.parse((await response.json()).data);
  const url = `https://api.cloudinary.com/v1_1/${signed.cloudName}/${resourceType}/upload`;
  if (signed.resourceType !== resourceType || signed.uploadUrl !== url) {
    throw new Error("Unexpected upload destination.");
  }

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signed.apiKey);
  form.append("timestamp", String(signed.timestamp));
  form.append("public_id", signed.publicId);
  form.append("overwrite", signed.overwrite);
  form.append("signature", signed.signature);

  const upload = await fetch(url, { method: "POST", body: form, signal });
  if (!upload.ok) throw new Error("Cloudinary could not upload this file.");

  const result = z.object({
    public_id: z.literal(signed.publicId),
    resource_type: z.literal(resourceType),
    existing: z.literal(false).optional(),
    secure_url: z.string().url().startsWith(`https://res.cloudinary.com/${signed.cloudName}/`),
  }).safeParse(await upload.json());
  if (!result.success) {
    throw new Error("Could not confirm the uploaded file.");
  }
  return {
    mediaUrl: result.data.secure_url,
    mediaPublicId: result.data.public_id,
    mediaType: result.data.resource_type,
  };
}
