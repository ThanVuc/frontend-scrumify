import { z } from "zod";

export const commentContentSchema = z
  .string()
  .trim()
  .min(1, "comment.validation.contentRequired");

export const createCommentSchema = z.object({
  content: commentContentSchema,
});

export const updateCommentSchema = z.object({
  content: commentContentSchema,
});
