import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z.string().url(),

  VITE_FIREBASE_API_KEY: z.string().min(1),
  VITE_FIREBASE_AUTH_DOMAIN: z.string().min(1),
  VITE_FIREBASE_PROJECT_ID: z.string().min(1),
  VITE_FIREBASE_APP_ID: z.string().min(1),

  VITE_PUSHER_KEY: z.string().min(1),
  VITE_PUSHER_CLUSTER: z.string().min(1),
});

export const env = envSchema.parse(import.meta.env);
