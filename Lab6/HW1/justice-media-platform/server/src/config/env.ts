import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  CLIENT_URL: z.string().url(),

  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//),

  FIREBASE_PROJECT_ID: z.string().min(1),

  FIREBASE_CLIENT_EMAIL: z.string().email(),

  FIREBASE_PRIVATE_KEY: z
    .string()
    .min(1)
    .transform((value) => value.replace(/\\n/g, "\n")),

  CLOUDINARY_CLOUD_NAME: z.string().min(1),

  CLOUDINARY_API_KEY: z.string().min(1),

  CLOUDINARY_API_SECRET: z.string().min(1),

  PUSHER_APP_ID: z.string().min(1),

  PUSHER_KEY: z.string().min(1),

  PUSHER_SECRET: z.string().min(1),

  PUSHER_CLUSTER: z.string().min(1),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment configuration:");

  for (const issue of result.error.issues) {
    console.error(`${issue.path.join(".")}: ${issue.message}`);
  }

  process.exit(1);
}

export const env = result.data;
