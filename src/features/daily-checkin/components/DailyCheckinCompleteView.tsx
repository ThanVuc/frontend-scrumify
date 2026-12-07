import { useTranslation } from "react-i18next";
import { ArrowRightIcon, CheckCircle2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";

type DailyCheckinCompleteViewProps = {
  formattedTargetDate: string;
  onContinue: () => void;
};

export const DailyCheckinCompleteView = ({
  formattedTargetDate,
  onContinue,
}: DailyCheckinCompleteViewProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col overflow-hidden">
      <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
        <div className="flex size-11 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
          <CheckCircle2Icon className="size-6" />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {t("dailyCheckin.complete.eyebrow")}
          </span>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {t("dailyCheckin.complete.title")}
          </h2>
          <p className="mx-auto max-w-xs text-[13px] leading-relaxed text-muted-foreground">
            {t("dailyCheckin.complete.subtitle")}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1 font-mono text-[11px] text-muted-foreground tabular-nums">
          <span>{formattedTargetDate}</span>
          <span className="text-border">·</span>
          <span className="text-foreground">
            {t("dailyCheckin.complete.badge")}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center border-t border-border bg-surface px-6 py-3.5">
        <Button
          type="button"
          onClick={onContinue}
          className="h-9 w-full gap-2 rounded-lg bg-accent text-[13px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover"
        >
          <span>{t("dailyCheckin.complete.continue")}</span>
          <ArrowRightIcon className="size-4" />
        </Button>
      </div>
    </div>
  );
};
