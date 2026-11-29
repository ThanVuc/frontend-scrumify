import { z } from "zod";

export const createEpicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Epic name is required" })
    .max(128, { error: "Epic name must be at most 128 characters" }),
  description: z.string(),
});

export const updateEpicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Epic name is required" })
    .max(128, { error: "Epic name must be at most 128 characters" })
    .optional(),
  description: z.string().optional(),
  pbis: z.array(z.string()).optional(),
  archived: z.boolean().optional(),
});
