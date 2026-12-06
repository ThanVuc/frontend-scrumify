import { z } from "zod";
import { TASK_STATUS } from "../constants/scrum.constants";
import { pbiPrioritySchema } from "./pbi.schema";

export const taskStatusSchema = z.enum([
  TASK_STATUS.TODO,
  TASK_STATUS.INPROGRESS,
  TASK_STATUS.INREVIEW,
  TASK_STATUS.DONE,
]);

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "task.validation.titleRequired")
    .max(256, "task.validation.titleMax"),
  description: z.string(),
  pbiId: z.string().min(1, "task.validation.pbiRequired"),
  isDebt: z.boolean(),
  assigneeId: z.string().nullable(),
  priority: pbiPrioritySchema,
  estimatedTimeHour: z
    .number()
    .min(0, "task.validation.estimateNonNegative")
    .nullable(),
  startDate: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
});

export const createChecklistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "task.validation.checklistNameRequired")
    .max(256, "task.validation.checklistNameMax"),
});

export const createWorklogSchema = z.object({
  assigneeId: z.string().min(1, "task.validation.assigneeRequired"),
  timeHours: z.number().gt(0, "task.validation.timeHoursPositive"),
  logDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "task.validation.logDateRequired"),
  description: z.string().optional(),
});
