import { useTranslation } from "react-i18next";
import {
  CalendarIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  GaugeIcon,
  LayersIcon,
  MessageSquareQuoteIcon,
  PencilIcon,
  PlayIcon,
  RocketIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SPRINT_STATUS, type SprintResponse } from "../../types";
import { ScrumProgressBar } from "../ScrumProgressBar";
import {
  formatSprintDateRange,
  normalizeSprintStatus,
} from "./SprintMetadata";

type SprintListRowProps = {
  projectId: string;
  sprint: SprintResponse;
  hasActiveSprint: boolean;
  isStatusUpdating: boolean;
  onEdit: (sprint: SprintResponse) => void;
  onPlan: (sprint: SprintResponse) => void;
  onStart: (sprint: SprintResponse) => void;
  onComplete: (sprint: SprintResponse) => void;
};

export const SprintListRow = ({
  projectId,
  sprint,
  hasActiveSprint,
  isStatusUpdating,
  onEdit,
  onPlan,
  onStart,
  onComplete,
}: SprintListRowProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const status = normalizeSprintStatus(sprint.status);
  const dateRange = formatSprintDateRange(
    sprint.startDate,
    sprint.endDate,
    locale,
  );

  const pbisCount = sprint.pBIsCount ?? 0;
  const spCount = sprint.sPCount ?? 0;
  const resolvedSp = sprint.resolvedSP ?? 0;
  const progressPct =
    spCount > 0 ? Math.min(100, Math.round((resolvedSp / spCount) * 100)) : 0;

  return (
    <div className="rounded-xl border border-border bg-surface p-4 transition-colors hover:border-white/[0.14]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {status === SPRINT_STATUS.ACTIVE ? (
              <Link
                to={`/projects/${projectId}/sprints/active`}
                className="truncate text-sm font-semibold text-foreground transition-colors hover:text-info"
              >
                {sprint.name}
              </Link>
            ) : (
              <span className="truncate text-sm font-semibold text-foreground">
                {sprint.name}
              </span>
            )}
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                status === SPRINT_STATUS.ACTIVE &&
                  "border-sky-500/30 bg-sky-500/10 text-sky-400",
                status === SPRINT_STATUS.PLANNED &&
                  "border-border bg-white/[0.04] text-muted-foreground",
                status === SPRINT_STATUS.COMPLETED &&
                  "border-indigo-400/30 bg-indigo-400/10 text-indigo-300",
              )}
            >
              {t(`sprint.status.${status}`)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {dateRange && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon className="size-3.5" />
                <span>{dateRange}</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1.5">
              <LayersIcon className="size-3.5" />
              <span>{t("sprint.list.pbisCount", { count: pbisCount })}</span>
            </span>

            {status === SPRINT_STATUS.ACTIVE && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <GaugeIcon className="size-3.5" />
                  <span>{t("sprint.list.spCount", { count: spCount })}</span>
                </span>
                <span className="font-mono text-sky-400">
                  {t("sprint.list.resolvedSummary", {
                    resolved: resolvedSp,
                    total: spCount,
                    percent: progressPct,
                  })}
                </span>
              </>
            )}

            {status === SPRINT_STATUS.PLANNED && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <GaugeIcon className="size-3.5" />
                  <span>{t("sprint.list.spPlanned", { count: spCount })}</span>
                </span>
                <span>{t("sprint.list.notStarted")}</span>
              </>
            )}

            {status === SPRINT_STATUS.COMPLETED && (
              <span className="inline-flex items-center gap-1.5 text-indigo-300">
                <CheckCircle2Icon className="size-3.5" />
                <span>
                  {t("sprint.list.completedSummary", {
                    percent: spCount > 0 ? progressPct : 100,
                    total: spCount,
                  })}
                </span>
              </span>
            )}
          </div>

          <div className="max-w-lg pt-1">
            <ScrumProgressBar
              value={
                status === SPRINT_STATUS.COMPLETED && spCount === 0
                  ? 100
                  : progressPct
              }
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {status === SPRINT_STATUS.ACTIVE && (
            <>
              <Link
                to={`/projects/${projectId}/sprints/${sprint.id}/retrospective`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
              >
                <MessageSquareQuoteIcon className="size-3.5 text-info" />
                <span>{t("sprint.actions.retrospective")}</span>
              </Link>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEdit(sprint)}
                className="h-auto gap-1.5 rounded-lg border-border bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground"
              >
                <PencilIcon className="size-3.5" />
                <span>{t("sprint.actions.updateSprint")}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isStatusUpdating}
                onClick={() => onComplete(sprint)}
                className="h-auto gap-1.5 rounded-lg border-border bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground disabled:opacity-40"
              >
                <CheckCircle2Icon className="size-3.5" />
                <span>{t("sprint.actions.completeSprint")}</span>
              </Button>
            </>
          )}

          {status === SPRINT_STATUS.PLANNED && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onPlan(sprint)}
                className={cn(
                  "h-auto gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                  !hasActiveSprint
                    ? "border-accent/40 bg-accent/15 text-foreground hover:border-accent/60 hover:bg-accent/25"
                    : "border-border bg-white/[0.04] text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground",
                )}
              >
                {!hasActiveSprint ? (
                  <RocketIcon className="size-3.5 text-info" />
                ) : (
                  <ClipboardListIcon className="size-3.5" />
                )}
                <span>
                  {!hasActiveSprint
                    ? t("sprint.actions.planAndActivateSprint")
                    : t("sprint.actions.planSprint")}
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={hasActiveSprint || isStatusUpdating}
                title={
                  hasActiveSprint
                    ? t("sprint.actions.activeSprintExistsHint")
                    : undefined
                }
                onClick={() => onStart(sprint)}
                className="h-auto gap-1.5 rounded-lg border-border bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground disabled:opacity-40"
              >
                <PlayIcon className="size-3.5" />
                <span>{t("sprint.actions.startSprint")}</span>
              </Button>
            </>
          )}

          {status === SPRINT_STATUS.COMPLETED && (
            <>
              <Link
                to={`/projects/${projectId}/sprints/${sprint.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
              >
                <PlayIcon className="size-3.5 text-emerald-400" />
                <span>{t("sprint.actions.viewHistory")}</span>
              </Link>
              <Link
                to={`/projects/${projectId}/sprints/${sprint.id}/retrospective`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
              >
                <MessageSquareQuoteIcon className="size-3.5 text-info" />
                <span>{t("sprint.actions.retrospective")}</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
