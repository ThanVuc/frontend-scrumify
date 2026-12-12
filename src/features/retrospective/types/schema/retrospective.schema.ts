import { z } from "zod";
import { ACTION_ITEM_STATUS } from "../constants/retrospective.constants";

export const submitReflectionSchema = z.object({
  wentWell: z
    .array(z.string().trim().min(1, { error: "Reflection entry cannot be blank" }))
    .min(1, { error: "At least one \"What went well\" entry is required" }),
  needsImprovement: z
    .array(z.string().trim().min(1, { error: "Reflection entry cannot be blank" }))
    .min(1, {
      error: "At least one \"What needs improvement\" entry is required",
    }),
});

export const createActionItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: "Title is required" })
    .max(256, { error: "Title must be at most 256 characters" }),
  description: z.string().optional(),
  assigneeId: z.string().min(1, { error: "Assignee is required" }),
  dueDate: z.string().nullable().optional(),
});

export const updateActionItemStatusSchema = z.object({
  status: z.enum(ACTION_ITEM_STATUS),
});
