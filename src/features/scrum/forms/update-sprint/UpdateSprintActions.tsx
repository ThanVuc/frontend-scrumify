import { useTranslation } from "react-i18next";
import { Loader2Icon, PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UpdateSprintFormInstance } from "./updateSprint.form";

type UpdateSprintActionsProps = {
  form: UpdateSprintFormInstance;
  canStartSprint?: boolean;
  isStartingSprint?: boolean;
  onSaveAndStart?: () => void;
  onCancel: () => void;
};

export const UpdateSprintActions = ({
  form,
  canStartSprint = false,
  isStartingSprint = false,
  onSaveAndStart,
  onCancel,
}: UpdateSprintActionsProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-end gap-2.5 border-t border-border px-5 py-3.5">
      <Button
        type="button"
        variant="ghost"
        disabled={isStartingSprint}
        onClick={onCancel}
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        {t("common.cancel")}
      </Button>

      <form.Subscribe
        selector={(state) => ({
          canSubmit: state.canSubmit,
          isSubmitting: state.isSubmitting,
        })}
      >
        {({ canSubmit, isSubmitting }) => {
          const isBusy = isSubmitting || isStartingSprint;
          return (
            <>
              <Button
                type="submit"
                variant={canStartSprint ? "outline" : "default"}
                disabled={!canSubmit || isBusy}
                className={
                  canStartSprint
                    ? "inline-flex h-auto items-center gap-1.5 rounded-lg border-border bg-white/[0.04] px-3.5 py-2 text-[13px] font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground disabled:opacity-40"
                    : "inline-flex h-auto items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover disabled:opacity-40"
                }
              >
                {isSubmitting && (
                  <Loader2Icon className="size-3.5 animate-spin" />
                )}
                <span>
                  {isSubmitting
                    ? t("sprint.update.submitting")
                    : canStartSprint
                      ? t("sprint.plan.saveChanges")
                      : t("sprint.update.submit")}
                </span>
              </Button>

              {canStartSprint && onSaveAndStart && (
                <Button
                  type="button"
                  disabled={!canSubmit || isBusy}
                  onClick={onSaveAndStart}
                  className="inline-flex h-auto items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover disabled:opacity-40"
                >
                  {isBusy ? (
                    <Loader2Icon className="size-3.5 animate-spin" />
                  ) : (
                    <PlayIcon className="size-3.5" />
                  )}
                  <span>{t("sprint.plan.saveAndActivate")}</span>
                </Button>
              )}
            </>
          );
        }}
      </form.Subscribe>
    </div>
  );
};
