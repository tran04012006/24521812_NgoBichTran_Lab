import { v2 as cloudinary } from "cloudinary";

import { env } from "./env.js";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  signature_algorithm: "sha256",
  secure: true,
});

export const isCloudinaryConfigured =
  env.CLOUDINARY_CLOUD_NAME !== "your_cloud_name" &&
  env.CLOUDINARY_API_KEY !== "your_api_key" &&
  env.CLOUDINARY_API_SECRET !== "your_api_secret";

export { cloudinary };
