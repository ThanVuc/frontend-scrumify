import { useTranslation } from "react-i18next";
import { DatePicker } from "@/components/ui/date-picker";
import type { UpdateSprintFormInstance } from "./updateSprint.form";

type UpdateSprintFieldsProps = {
  form: UpdateSprintFormInstance;
  isPlanned: boolean;
};

export const UpdateSprintFields = ({
  form,
  isPlanned,
}: UpdateSprintFieldsProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";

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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <form.Field name="startDate">
          {(field) => (
            <div className="space-y-1.5">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("sprint.fields.startDate")}
              </span>
              <DatePicker
                value={field.state.value}
                disabled={!isPlanned}
                onChange={field.handleChange}
                placeholder={t("task.fields.selectDate")}
                clearLabel={t("task.fields.clearDate")}
                ariaLabel={t("sprint.fields.startDate")}
                locale={locale}
                align="start"
                className="w-full py-1.5"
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
              <div className="space-y-1.5">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("sprint.fields.endDate")}
                </span>
                <DatePicker
                  value={field.state.value}
                  disabled={!isPlanned}
                  onChange={field.handleChange}
                  placeholder={t("task.fields.selectDate")}
                  clearLabel={t("task.fields.clearDate")}
                  ariaLabel={t("sprint.fields.endDate")}
                  locale={locale}
                  align="start"
                  className="w-full py-1.5"
                />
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

      {!isPlanned && (
        <p className="text-[11px] text-muted-foreground">
          {t("sprint.update.datesLockedHint")}
        </p>
      )}
    </div>
  );
};
