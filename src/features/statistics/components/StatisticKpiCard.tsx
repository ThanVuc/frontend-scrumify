import type { ReactNode } from "react";
import { InfoIcon, type LucideIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type StatisticKpiCardProps = {
  label: string;
  value: ReactNode;
  unit?: string;
  subtext?: string;
  tooltip?: string;
  icon: LucideIcon;
  accentClassName?: string;
  valueClassName?: string;
};

export const StatisticKpiCard = ({
  label,
  value,
  unit,
  subtext,
  tooltip,
  icon: Icon,
  accentClassName = "text-foreground-secondary",
  valueClassName = "text-foreground",
}: StatisticKpiCardProps) => {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3.5">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[11.5px] font-medium text-muted-foreground">
            {label}
          </span>
          {tooltip && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label={tooltip}
                    className="inline-flex size-4 shrink-0 items-center justify-center rounded-full text-muted-foreground/80 transition-colors hover:text-foreground"
                  >
                    <InfoIcon className="size-3.5" />
                  </button>
                }
              />
              <TooltipContent className="max-w-xs text-xs">
                {tooltip}
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        <div className="flex items-baseline gap-1.5">
          <span
            className={cn(
              "text-xl font-semibold tracking-tight tabular-nums",
              valueClassName,
            )}
          >
            {value}
          </span>
          {unit && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {unit}
            </span>
          )}
        </div>

        {subtext && (
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {subtext}
          </span>
        )}
      </div>

      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated",
          accentClassName,
        )}
      >
        <Icon className="size-4" />
      </div>
    </div>
  );
};
