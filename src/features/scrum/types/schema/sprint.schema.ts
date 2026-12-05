import { z } from "zod";

const sprintBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "sprint.validation.nameRequired" })
    .max(128, { error: "sprint.validation.nameMax" }),
  goal: z.string(),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
});

const validateDateRange = (
  val: { startDate: string | null; endDate: string | null },
  ctx: z.RefinementCtx,
) => {
  if (val.startDate && val.endDate && val.endDate < val.startDate) {
    ctx.addIssue({
      code: "custom",
      message: "sprint.validation.endDateBeforeStart",
      path: ["endDate"],
    });
  }
};

export const createSprintSchema = sprintBaseSchema.superRefine(validateDateRange);

export const updateSprintSchema = sprintBaseSchema.superRefine(validateDateRange);
