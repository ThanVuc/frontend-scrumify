import { useTranslation } from "react-i18next";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { CreateSprintFormInstance } from "./createSprint.form";

type CreateSprintActionsProps = {
  form: CreateSprintFormInstance;
  createMore: boolean;
  onCreateMoreChange: (value: boolean) => void;
  onCancel: () => void;
};

export const CreateSprintActions = ({
  form,
  createMore,
  onCreateMoreChange,
  onCancel,
}: CreateSprintActionsProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-3.5">
      <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
        <span>{t("sprint.create.createMore")}</span>
        <Switch checked={createMore} onCheckedChange={onCreateMoreChange} />
      </label>

      <Button
        type="button"
        variant="ghost"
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
        {({ canSubmit, isSubmitting }) => (
          <Button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="inline-flex h-auto items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover disabled:opacity-40"
          >
            {isSubmitting && <Loader2Icon className="size-3.5 animate-spin" />}
            <span>
              {isSubmitting
                ? t("sprint.create.submitting")
                : t("sprint.create.submit")}
            </span>
          </Button>
        )}
      </form.Subscribe>
    </div>
  );
};
