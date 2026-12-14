import "dotenv/config";

import { S3Client } from "@aws-sdk/client-s3";

const {
  AWS_REGION,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  AWS_S3_BUCKET,
} = process.env;

if (
  !AWS_REGION ||
  !AWS_ACCESS_KEY_ID ||
  !AWS_SECRET_ACCESS_KEY ||
  !AWS_S3_BUCKET
) {
  throw new Error("Missing AWS S3 configuration");
}

export const s3 = new S3Client({
  region: AWS_REGION,
});

export const BUCKET = AWS_S3_BUCKET;
