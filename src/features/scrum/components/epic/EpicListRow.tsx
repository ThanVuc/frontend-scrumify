import { useTranslation } from "react-i18next";
import { ChevronRightIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { EpicListItem } from "../../types";

type EpicListRowProps = {
  epic: EpicListItem;
  onSelect: (epicId: string) => void;
};

export const EpicListRow = ({ epic, onSelect }: EpicListRowProps) => {
  const { t } = useTranslation();
  const completionPct = Math.min(
    100,
    Math.max(0, Math.round(epic.statistic.completionPercentage)),
  );

  return (
    <Card
      role="link"
      tabIndex={0}
      onClick={() => onSelect(epic.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(epic.id);
        }
      }}
      className="cursor-pointer rounded-xl border border-border bg-surface py-0 shadow-none ring-0 transition-all hover:border-foreground/15 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <CardContent className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-info" />
            {epic.code}
          </span>

          <h2 className="min-w-0 truncate text-sm font-semibold text-foreground">
            {epic.name}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-4 sm:pl-4">
          <div className="w-40 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>{t("epic.list.rowStats", {
                completed: epic.statistic.completionCount,
                inProgress: epic.statistic.inProgressCount,
              })}</span>
              <span className="font-semibold text-foreground">
                {completionPct}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );
};
