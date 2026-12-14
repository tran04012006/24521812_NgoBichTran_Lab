import { createHash } from "node:crypto";

import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { fileTypeFromBuffer } from "file-type";

import { s3, BUCKET } from "../config/s3.js";
import { ALLOWED_TYPES, MAX_FILE_SIZE } from "../config/upload.js";

const pendingKeyPattern =
  /^pending\/([a-f0-9]{64})\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(jpg|png|webp)$/;

export const getOwnerHash = (uid) =>
  createHash("sha256").update(uid).digest("hex");

const createError = (status, message) =>
  Object.assign(new Error(message), { status });

const isUnavailable = (error) =>
  [403, 404].includes(error.$metadata?.httpStatusCode);

const headObject = async (key) => {
  try {
    return await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
  } catch (error) {
    if (isUnavailable(error)) return null;
    throw error;
  }
};

const deleteUpload = (key, versionId) =>
  s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key, VersionId: versionId }));

const getVerifiedMedia = async (key) => {
  const metadata = await headObject(key);
  if (!metadata) throw createError(404, "Upload not found");

  return {
    mediaKey: key,
    mediaType: metadata.ContentType,
    fileSize: metadata.ContentLength,
  };
};

export const confirmUpload = async (uid, key) => {
  const match = pendingKeyPattern.exec(key);
  if (!match || match[0] !== key || match[1] !== getOwnerHash(uid)) {
    throw createError(403, "Invalid upload ownership");
  }

  const verifiedKey = key.replace(/^pending\//, "verified/");
  const metadata = await headObject(key);
  if (!metadata) return getVerifiedMedia(verifiedKey);

  const { VersionId: versionId, ContentLength: fileSize, ContentType: mediaType } =
    metadata;

  if (!versionId || versionId === "null") {
    throw createError(500, "S3 bucket versioning must be enabled");
  }

  if (!Number.isSafeInteger(fileSize) || fileSize <= 0 || fileSize > MAX_FILE_SIZE) {
    await deleteUpload(key, versionId);
    throw createError(413, "Invalid file size");
  }

  if (ALLOWED_TYPES.get(mediaType) !== match[2]) {
    await deleteUpload(key, versionId);
    throw createError(415, "Unsupported media type");
  }

  try {
    const object = await s3.send(
      new GetObjectCommand({ Bucket: BUCKET, Key: key, VersionId: versionId })
    );
    const bytes = await object.Body.transformToByteArray();
    const detectedType = await fileTypeFromBuffer(bytes).catch(() => undefined);

    if (detectedType?.mime !== mediaType) {
      await deleteUpload(key, versionId);
      throw createError(415, "File content does not match its declared type");
    }

    await s3.send(
      new CopyObjectCommand({
        Bucket: BUCKET,
        CopySource: `${BUCKET}/${key}?versionId=${encodeURIComponent(versionId)}`,
        Key: verifiedKey,
        IfNoneMatch: "*",
        ContentType: mediaType,
        MetadataDirective: "REPLACE",
        ContentDisposition: "inline",
      })
    );
  } catch (error) {
    const status = error.$metadata?.httpStatusCode;
    if (isUnavailable(error) || status === 409 || status === 412) {
      const verified = await getVerifiedMedia(verifiedKey);
      await deleteUpload(key, versionId);
      return verified;
    }
    throw error;
  }

  await deleteUpload(key, versionId);
  return { mediaKey: verifiedKey, mediaType, fileSize };
};
