import { useState } from "react";
import { useTranslation } from "react-i18next";
import { addDays, format, isValid, parse } from "date-fns";
import { ChevronDownIcon, ClockIcon } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CreateSprintFormInstance } from "./createSprint.form";

const ISO_DATE_FORMAT = "yyyy-MM-dd";
const DURATION_WEEKS = [1, 2, 3, 4] as const;

type DurationPreset = (typeof DURATION_WEEKS)[number] | "custom";

type CreateSprintFieldsProps = {
  form: CreateSprintFormInstance;
};

export const CreateSprintFields = ({ form }: CreateSprintFieldsProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const [durationPreset, setDurationPreset] = useState<DurationPreset>(2);

  const applyDurationPreset = (weeks: (typeof DURATION_WEEKS)[number]) => {
    setDurationPreset(weeks);
    const currentStart = form.getFieldValue("startDate");
    const baseDate = currentStart
      ? parse(currentStart, ISO_DATE_FORMAT, new Date())
      : new Date();
    const safeStart = isValid(baseDate) ? baseDate : new Date();
    const nextStart = format(safeStart, ISO_DATE_FORMAT);
    const nextEnd = format(addDays(safeStart, weeks * 7 - 1), ISO_DATE_FORMAT);

    form.setFieldValue("startDate", nextStart);
    form.setFieldValue("endDate", nextEnd);
  };

  return (
    <div className="space-y-4 px-6 py-4">
      <form.Field name="name">
        {(field) => {
          const error = field.state.meta.errors[0];
          const errorKey =
            typeof error === "string"
              ? error
              : error && typeof error === "object" && "message" in error
                ? String(error.message)
                : null;

          return (
            <div className="space-y-1">
              <input
                type="text"
                autoFocus
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                placeholder={t("sprint.create.namePlaceholder")}
                className="w-full bg-transparent text-base font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {field.state.meta.isTouched && errorKey && (
                <p className="text-xs text-destructive">
                  {t(errorKey as never)}
                </p>
              )}
            </div>
          );
        }}
      </form.Field>

      <form.Field name="goal">
        {(field) => (
          <textarea
            rows={3}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            placeholder={t("sprint.create.goalPlaceholder")}
            className="w-full resize-none rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-foreground/20 focus:outline-none"
          />
        )}
      </form.Field>

      <div className="space-y-2.5 border-t border-border pt-3">
        <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t("sprint.create.cycleParameters")}
        </span>

        <div className="flex flex-wrap items-center gap-2.5">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
                />
              }
            >
              <ClockIcon className="size-3.5 text-muted-foreground" />
              <span>
                {durationPreset === "custom"
                  ? t("sprint.create.durationCustom")
                  : t("sprint.create.durationWeeks", { count: durationPreset })}
              </span>
              <ChevronDownIcon className="size-3 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-36 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {DURATION_WEEKS.map((weeks) => (
                <DropdownMenuItem
                  key={weeks}
                  onClick={() => applyDurationPreset(weeks)}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  {t("sprint.create.durationWeeks", { count: weeks })}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <form.Field name="startDate">
            {(field) => (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground">
                  {t("sprint.fields.startDate")}
                </span>
                <DatePicker
                  value={field.state.value}
                  onChange={(next) => {
                    field.handleChange(next);
                    if (next && durationPreset !== "custom") {
                      const parsed = parse(next, ISO_DATE_FORMAT, new Date());
                      if (isValid(parsed)) {
                        form.setFieldValue(
                          "endDate",
                          format(
                            addDays(parsed, durationPreset * 7 - 1),
                            ISO_DATE_FORMAT,
                          ),
                        );
                      }
                    }
                  }}
                  placeholder={t("task.fields.selectDate")}
                  clearLabel={t("task.fields.clearDate")}
                  ariaLabel={t("sprint.fields.startDate")}
                  locale={locale}
                  align="start"
                />
              </div>
            )}
          </form.Field>

          <form.Field name="endDate">
            {(field) => {
              const error = field.state.meta.errors[0];
              const errorKey =
                typeof error === "string"
                  ? error
                  : error && typeof error === "object" && "message" in error
                    ? String(error.message)
                    : null;

              return (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-muted-foreground">
                      {t("sprint.fields.endDate")}
                    </span>
                    <DatePicker
                      value={field.state.value}
                      onChange={(next) => {
                        setDurationPreset("custom");
                        field.handleChange(next);
                      }}
                      placeholder={t("task.fields.selectDate")}
                      clearLabel={t("task.fields.clearDate")}
                      ariaLabel={t("sprint.fields.endDate")}
                      locale={locale}
                      align="start"
                    />
                  </div>
                  {errorKey && (
                    <p className="text-[11px] text-destructive">
                      {t(errorKey as never)}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>
        </div>
      </div>
    </div>
  );
};
