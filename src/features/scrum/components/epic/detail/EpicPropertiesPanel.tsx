import { useTranslation } from "react-i18next";
import {
  ArchiveIcon,
  ClockIcon,
  GaugeIcon,
  ListChecksIcon,
  RefreshCwIcon,
  UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PBI_STATUS, type EpicDetailResponse } from "../../../types";
import { normalizePbiStatus } from "../../pbi/PbiMetadataBadges";
import { ScrumCodePropertyRow } from "../../ScrumCodePropertyRow";

const formatShortDate = (value: string, locale: string): string => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
};

type EpicPropertiesPanelProps = {
  epic: EpicDetailResponse;
  isArchiving?: boolean;
  onArchive: () => void;
};

export const EpicPropertiesPanel = ({
  epic,
  isArchiving = false,
  onArchive,
}: EpicPropertiesPanelProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";

  const totalPbis = epic.backlogItems.length;
  const totalPoints = epic.backlogItems.reduce(
    (sum, item) => sum + (item.storyPoint ?? 0),
    0,
  );

  let doneCount = 0;
  let inProgressCount = 0;
  let todoCount = 0;

  for (const item of epic.backlogItems) {
    const status = normalizePbiStatus(item.status);
    if (status === PBI_STATUS.DONE) {
      doneCount += 1;
    } else if (
      status === PBI_STATUS.INPROGRESS ||
      status === PBI_STATUS.INREVIEW
    ) {
      inProgressCount += 1;
    } else {
      todoCount += 1;
    }
  }

  const donePct = totalPbis > 0 ? Math.round((doneCount / totalPbis) * 100) : 0;
  const inProgressPct =
    totalPbis > 0 ? Math.round((inProgressCount / totalPbis) * 100) : 0;

  return (
    <aside className="w-full shrink-0 space-y-4 rounded-xl border border-border bg-surface p-4 lg:w-72">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t("pbi.detail.propertiesTitle")}
      </h2>

      <div className="space-y-3 text-xs">
        <ScrumCodePropertyRow code={epic.code} />

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <ListChecksIcon className="size-3.5" />
            {t("epic.detail.backlogItemsLabel")}
          </span>
          <span className="font-mono font-medium text-foreground-secondary">
            {t("epic.detail.pbisCount", { count: totalPbis })}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <GaugeIcon className="size-3.5" />
            {t("epic.detail.totalStoryPoints")}
          </span>
          <span className="font-mono font-medium text-foreground-secondary">
            {totalPoints} {t("pbi.detail.spUnit")}
          </span>
        </div>
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t("epic.detail.progress")}
          </span>
          <span className="font-mono font-semibold text-foreground">
            {donePct}%
          </span>
        </div>

        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
          {donePct > 0 && (
            <div
              className="h-full bg-emerald-400 transition-all"
              style={{ width: `${donePct}%` }}
            />
          )}
          {inProgressPct > 0 && (
            <div
              className="h-full bg-sky-400 transition-all"
              style={{ width: `${inProgressPct}%` }}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            {doneCount} {t("pbi.status.DONE")}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-sky-400" />
            {inProgressCount} {t("pbi.status.INPROGRESS")}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-muted-foreground" />
            {todoCount} {t("pbi.status.TODO")}
          </span>
        </div>
      </div>

      <div className="space-y-2 border-t border-border pt-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <UserIcon className="size-3.5" />
            {t("pbi.fields.createdBy")}
          </span>
          <span className="inline-flex max-w-36 items-center gap-1.5 font-medium text-foreground-secondary">
            {epic.createdBy?.name ? (
              <>
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated text-[10px] font-semibold text-foreground"
                >
                  {epic.createdBy.name[0]?.toUpperCase() ?? "?"}
                </span>
                <span className="truncate">{epic.createdBy.name}</span>
              </>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <ClockIcon className="size-3.5" />
            {t("pbi.detail.created")}
          </span>
          <span className="font-mono text-foreground-subtle">
            {formatShortDate(epic.createdAt, locale)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <RefreshCwIcon className="size-3.5" />
            {t("pbi.detail.updated")}
          </span>
          <span className="font-mono text-foreground-subtle">
            {formatShortDate(epic.updatedAt, locale)}
          </span>
        </div>
      </div>

      <div className="border-t border-border pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isArchiving}
          onClick={onArchive}
          className="h-auto w-full justify-center gap-1.5 rounded-lg border-destructive/30 bg-destructive/10 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/20 hover:text-destructive"
        >
          <ArchiveIcon className="size-3.5" />
          <span>{t("epic.detail.archive")}</span>
        </Button>
      </div>
    </aside>
  );
};
