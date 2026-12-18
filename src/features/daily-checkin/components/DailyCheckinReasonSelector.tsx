import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarOffIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { NO_WORKLOG_REASON, type NoWorklogReason } from "../types";

const REASON_OPTIONS: readonly NoWorklogReason[] = [
  NO_WORKLOG_REASON.DAY_OFF,
  NO_WORKLOG_REASON.MEETINGS,
  NO_WORKLOG_REASON.BLOCKED,
  NO_WORKLOG_REASON.NO_PROGRESS,
  NO_WORKLOG_REASON.OTHER,
];

type DailyCheckinReasonSelectorProps = {
  selectedReason: NoWorklogReason | null;
  customReason: string;
  onSelectReason: (reason: NoWorklogReason | null) => void;
  onCustomReasonChange: (value: string) => void;
};

export const DailyCheckinReasonSelector = ({
  selectedReason,
  customReason,
  onSelectReason,
  onCustomReasonChange,
}: DailyCheckinReasonSelectorProps) => {
  const { t } = useTranslation();
  const [isCollapsed, setIsCollapsed] = useState(true);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <button
        type="button"
        aria-expanded={!isCollapsed}
        onClick={() => setIsCollapsed((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-elevated"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <CalendarOffIcon className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate text-[13px] font-semibold text-foreground">
            {t("dailyCheckin.reason.title")}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2">
          {isCollapsed && selectedReason && (
            <span className="rounded-md border border-accent/40 bg-accent/15 px-2 py-0.5 text-[11px] font-medium text-foreground">
              {t(`dailyCheckin.reason.options.${selectedReason}`)}
            </span>
          )}
          <ChevronDownIcon
            className={cn(
              "size-4 text-muted-foreground transition-transform duration-150",
              !isCollapsed && "rotate-180",
            )}
          />
        </span>
      </button>

      {!isCollapsed && (
        <div className="flex flex-col gap-3 border-t border-border px-3.5 py-3">
          <p className="text-xs text-muted-foreground">
            {t("dailyCheckin.reason.subtitle")}
          </p>

          <div className="flex flex-wrap gap-2">
            {REASON_OPTIONS.map((reason) => {
              const isSelected = selectedReason === reason;

              return (
                <button
                  key={reason}
                  type="button"
                  onClick={() => onSelectReason(isSelected ? null : reason)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    isSelected
                      ? "border-accent/60 bg-accent/15 text-foreground"
                      : "border-border bg-surface-elevated text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground",
                  )}
                >
                  {t(`dailyCheckin.reason.options.${reason}`)}
                </button>
              );
            })}
          </div>

          {selectedReason === NO_WORKLOG_REASON.OTHER && (
            <div className="flex flex-col gap-1.5 pt-1">
              <label
                htmlFor="daily-checkin-custom-reason"
                className="text-[11px] font-medium text-muted-foreground"
              >
                {t("dailyCheckin.reason.otherLabel")}
              </label>
              <input
                id="daily-checkin-custom-reason"
                type="text"
                autoFocus
                value={customReason}
                onChange={(event) => onCustomReasonChange(event.target.value)}
                placeholder={t("dailyCheckin.reason.otherPlaceholder")}
                className="h-9 rounded-lg border border-border bg-surface-inset px-3 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-accent/60 focus:outline-none"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
