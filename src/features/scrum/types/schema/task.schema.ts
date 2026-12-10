import { z } from "zod";
import { TASK_STATUS, TASK_WORK_TYPE } from "../constants/scrum.constants";
import { pbiPrioritySchema } from "./pbi.schema";

export const taskStatusSchema = z.enum([
  TASK_STATUS.TODO,
  TASK_STATUS.INPROGRESS,
  TASK_STATUS.INREVIEW,
  TASK_STATUS.DONE,
]);

export const taskWorkTypeSchema = z.enum([
  TASK_WORK_TYPE.DEVELOPMENT,
  TASK_WORK_TYPE.BUG_FIX,
  TASK_WORK_TYPE.TESTING,
  TASK_WORK_TYPE.DESIGN,
  TASK_WORK_TYPE.RESEARCH,
  TASK_WORK_TYPE.DOCUMENTATION,
  TASK_WORK_TYPE.DEVOPS,
  TASK_WORK_TYPE.OTHER,
]);

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "task.validation.titleRequired")
    .max(256, "task.validation.titleMax"),
  description: z.string(),
  pbiId: z.string().min(1, "task.validation.pbiRequired"),
  workType: taskWorkTypeSchema,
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
