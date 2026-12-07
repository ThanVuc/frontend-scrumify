import { z } from "zod";
import {
  DAILY_CHECKIN_TASK_STATUS,
  NO_WORKLOG_REASON,
} from "../constants/dailyCheckin.constants";

export const dailyCheckinTaskStatusSchema = z.enum([
  DAILY_CHECKIN_TASK_STATUS.TODO,
  DAILY_CHECKIN_TASK_STATUS.INPROGRESS,
  DAILY_CHECKIN_TASK_STATUS.INREVIEW,
  DAILY_CHECKIN_TASK_STATUS.DONE,
]);

export const noWorklogReasonSchema = z.enum([
  NO_WORKLOG_REASON.DAY_OFF,
  NO_WORKLOG_REASON.MEETINGS,
  NO_WORKLOG_REASON.BLOCKED,
  NO_WORKLOG_REASON.NO_PROGRESS,
  NO_WORKLOG_REASON.OTHER,
]);

export const dailyCheckinTaskUpdateItemSchema = z
  .object({
    taskId: z.string().min(1),
    status: dailyCheckinTaskStatusSchema.optional(),
    timeHours: z
      .number()
      .gt(0, { error: "dailyCheckin.validation.timeHoursPositive" })
      .optional(),
    logDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, {
        error: "dailyCheckin.validation.invalidDate",
      })
      .optional(),
    description: z.string().optional(),
  })
  .refine(
    (item) => item.status !== undefined || item.timeHours !== undefined,
    {
      message: "dailyCheckin.validation.updateRequired",
    },
  );

export const completeDailyCheckinSchema = z
  .object({
    taskUpdates: z.array(dailyCheckinTaskUpdateItemSchema).optional(),
    noWorklogReason: noWorklogReasonSchema.optional(),
    customReason: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (
      val.noWorklogReason === NO_WORKLOG_REASON.OTHER &&
      !val.customReason?.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        message: "dailyCheckin.validation.customReasonRequired",
        path: ["customReason"],
      });
    }
  });
