import { z } from "zod";

export const signMediaSchema = z
  .object({
    resourceType: z.enum(["image", "video"]),
  })
  .strict();

export type SignMediaInput = z.infer<
  typeof signMediaSchema
>;
