import { useTranslation } from "react-i18next";
import { format, formatDistanceToNow, isToday, isValid, parseISO } from "date-fns";
import { vi as viLocale } from "date-fns/locale";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  ClockIcon,
  FolderIcon,
  LayersIcon,
  ListChecksIcon,
  PlusIcon,
  RocketIcon,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ApiErrorState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useAuth } from "@/shared/hooks/useAuth";
import { ApiError } from "@/shared/types/error";
import { useDailyNews } from "../hooks";
import type { DailyNewsTaskItem } from "../types";

type DailyNewsPageProps = {
  onNewProject?: () => void;
};

const getGreetingKey = (hour: number) => {
  if (hour < 12) return "dailyNews.greeting.morning" as const;
  if (hour < 18) return "dailyNews.greeting.afternoon" as const;
  return "dailyNews.greeting.evening" as const;
};

const normalizeStatus = (status: string): "INPROGRESS" | "INREVIEW" | "TODO" => {
  const upper = status.replace(/[\s_-]/g, "").toUpperCase();
  if (upper === "INPROGRESS") return "INPROGRESS";
  if (upper === "INREVIEW") return "INREVIEW";
  return "TODO";
};

const normalizePriority = (
  priority: string,
): "LOW" | "MEDIUM" | "HIGH" | "HIGHEST" => {
  const upper = priority.trim().toUpperCase();
  if (upper === "HIGHEST" || upper === "CRITICAL") return "HIGHEST";
  if (upper === "HIGH") return "HIGH";
  if (upper === "MEDIUM") return "MEDIUM";
  return "LOW";
};

const TASK_STATUS_STYLE = {
  INPROGRESS: {
    dot: "bg-accent",
    badge: "border-accent/30 bg-accent/15 text-accent",
    labelKey: "pbi.status.INPROGRESS",
  },
  INREVIEW: {
    dot: "bg-emerald-400",
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
    labelKey: "pbi.status.INREVIEW",
  },
  TODO: {
    dot: "bg-muted-foreground",
    badge: "border-border bg-surface-inset text-foreground-secondary",
    labelKey: "pbi.status.TODO",
  },
} as const;

const formatTaskDueDate = (
  dueDate: string | null,
  locale: string,
): {
  key:
    | "dailyNews.continueWorking.dueToday"
    | "dailyNews.continueWorking.overdueDate"
    | "dailyNews.continueWorking.dueDate";
  date?: string;
  isUrgent: boolean;
  isOverdue: boolean;
} | null => {
  if (!dueDate) return null;
  const parsed = parseISO(dueDate);
  if (!isValid(parsed)) return null;

  if (isToday(parsed)) {
    return {
      key: "dailyNews.continueWorking.dueToday",
      isUrgent: true,
      isOverdue: false,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(parsed);
  dueDay.setHours(0, 0, 0, 0);

  const formatted = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  }).format(parsed);

  if (dueDay < today) {
    return {
      key: "dailyNews.continueWorking.overdueDate",
      date: formatted,
      isUrgent: true,
      isOverdue: true,
    };
  }

  return {
    key: "dailyNews.continueWorking.dueDate",
    date: formatted,
    isUrgent: false,
    isOverdue: false,
  };
};

const formatRelativeVisit = (
  isoTimestamp: string,
  isVietnamese: boolean,
  justNowLabel: string,
): string => {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return justNowLabel;

  const diffMs = Date.now() - parsed.getTime();
  if (diffMs < 60_000) return justNowLabel;

  return formatDistanceToNow(parsed, {
    addSuffix: true,
    locale: isVietnamese ? viLocale : undefined,
  });
};

const TaskRow = ({
  task,
  locale,
}: {
  task: DailyNewsTaskItem;
  locale: string;
}) => {
  const { t } = useTranslation();
  const normalizedStatus = normalizeStatus(task.status);
  const statusStyle = TASK_STATUS_STYLE[normalizedStatus];
  const normalizedPriority = normalizePriority(task.priority);
  const isHighPriority =
    normalizedPriority === "HIGH" || normalizedPriority === "HIGHEST";
  const dueInfo = formatTaskDueDate(task.dueDate, locale);

  return (
    <Link
      to={`/projects/${task.project.id}/tasks/${task.id}`}
      className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-elevated"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={cn("mt-1.5 size-2 shrink-0 rounded-full", statusStyle.dot)}
          title={t(statusStyle.labelKey)}
        />
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
              {task.code}
            </span>
            <span className="truncate text-[13px] font-medium text-foreground group-hover:text-white">
              {task.title}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <span>{task.project.name}</span>
            {task.sprint && (
              <>
                <span>·</span>
                <span>{task.sprint.name}</span>
              </>
            )}
            <span>·</span>
            <span className={cn(isHighPriority && "text-amber-400")}>
              {t(`pbi.priority.${normalizedPriority}`)}
            </span>
            {dueInfo && (
              <>
                <span>·</span>
                <span
                  className={cn(
                    "font-mono",
                    dueInfo.isOverdue
                      ? "text-destructive"
                      : dueInfo.isUrgent
                        ? "text-amber-400"
                        : undefined,
                  )}
                >
                  {dueInfo.date
                    ? t(dueInfo.key, { date: dueInfo.date })
                    : t(dueInfo.key)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <span
          className={cn(
            "rounded-md border px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap",
            statusStyle.badge,
          )}
        >
          {t(statusStyle.labelKey)}
        </span>
        <ChevronRightIcon className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
      </div>
    </Link>
  );
};

export const DailyNewsPage = ({ onNewProject }: DailyNewsPageProps) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useDailyNews();

  const isVietnamese = i18n.language.startsWith("vi");
  const locale = isVietnamese ? "vi-VN" : "en-US";
  const now = new Date();
  const currentDateLabel = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);
  const greeting = t(getGreetingKey(now.getHours()), {
    name: user?.username ?? "",
  });

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleNewProject = () => {
    if (onNewProject) {
      onNewProject();
      return;
    }
    navigate("/projects");
  };

  const viewAllTasksTarget = data?.continueWorkingTasks[0]
    ? `/projects/${data.continueWorkingTasks[0].project.id}/tasks`
    : "/projects";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <header className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span>{currentDateLabel}</span>
            <span>·</span>
            <span>{t("dailyNews.workspaceBadge")}</span>
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {greeting}
          </h1>
          <p className="text-xs text-muted-foreground">
            {t("dailyNews.subtitle")}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            onClick={handleNewProject}
            className="h-8 gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-accent-foreground hover:bg-accent-hover"
          >
            <PlusIcon className="size-3.5" />
            <span>{t("dailyNews.newProject")}</span>
          </Button>
        </div>
      </header>

      {isLoading && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <Skeleton
                key={idx}
                className="h-[74px] rounded-xl bg-white/[0.06]"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Skeleton className="h-80 rounded-xl bg-white/[0.06] lg:col-span-7" />
            <Skeleton className="h-80 rounded-xl bg-white/[0.06] lg:col-span-5" />
          </div>
        </div>
      )}

      {!isLoading && (isError || !data) && (
        <ApiErrorState
          title={t("dailyNews.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && data && (
        <>
          <section
            aria-label={t("dailyNews.overview.ariaLabel")}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[11.5px] font-medium text-muted-foreground">
                  {t("dailyNews.overview.myTasks")}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-semibold text-foreground tabular-nums">
                    {data.overview.unfinishedAssignedTasksCount}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {t("dailyNews.overview.myTasksHint")}
                  </span>
                </div>
              </div>
              <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-foreground-secondary">
                <ListChecksIcon className="size-4" />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[11.5px] font-medium text-muted-foreground">
                  {t("dailyNews.overview.inProgress")}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-semibold text-foreground tabular-nums">
                    {data.overview.inProgressTasksCount}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {t("dailyNews.overview.inProgressHint")}
                  </span>
                </div>
              </div>
              <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-accent">
                <ClockIcon className="size-4" />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[11.5px] font-medium text-muted-foreground">
                  {t("dailyNews.overview.tasksDone")}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-semibold text-foreground tabular-nums">
                    {data.overview.doneTasksCount}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {t("dailyNews.overview.tasksDoneHint", {
                      total: data.overview.totalAssignedTasksCount,
                    })}
                  </span>
                </div>
              </div>
              <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-emerald-400">
                <CheckCircle2Icon className="size-4" />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[11.5px] font-medium text-muted-foreground">
                  {t("dailyNews.overview.activeProjects")}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-semibold text-foreground tabular-nums">
                    {data.overview.activeProjectsCount}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {t("dailyNews.overview.activeProjectsHint")}
                  </span>
                </div>
              </div>
              <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-emerald-400">
                <RocketIcon className="size-4" />
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <section
              aria-label={t("dailyNews.continueWorking.title")}
              className="flex flex-col gap-2.5 lg:col-span-7"
            >
              <div className="flex items-end justify-between gap-2 px-0.5">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    {t("dailyNews.continueWorking.title")}
                  </h2>
                  <p className="text-[11.5px] text-muted-foreground">
                    {t("dailyNews.continueWorking.subtitle")}
                  </p>
                </div>
                <Link
                  to={viewAllTasksTarget}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  <span>{t("dailyNews.continueWorking.viewAll")}</span>
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>

              {data.continueWorkingTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
                  <CheckCircle2Icon className="size-6 text-emerald-400" />
                  <p className="text-xs font-medium text-foreground">
                    {t("dailyNews.continueWorking.emptyTitle")}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {t("dailyNews.continueWorking.emptyDescription")}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                  {data.continueWorkingTasks.map((task) => (
                    <TaskRow key={task.id} task={task} locale={locale} />
                  ))}
                </div>
              )}
            </section>

            <section
              aria-label={t("dailyNews.recentProjects.title")}
              className="flex flex-col gap-2.5 lg:col-span-5"
            >
              <div className="flex items-end justify-between gap-2 px-0.5">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    {t("dailyNews.recentProjects.title")}
                  </h2>
                  <p className="text-[11.5px] text-muted-foreground">
                    {t("dailyNews.recentProjects.subtitle")}
                  </p>
                </div>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  <span>{t("dailyNews.recentProjects.viewAll")}</span>
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>

              {data.recentProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
                  <FolderIcon className="size-6 text-muted-foreground" />
                  <p className="text-xs font-medium text-foreground">
                    {t("dailyNews.recentProjects.emptyTitle")}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {t("dailyNews.recentProjects.emptyDescription")}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                  {data.recentProjects.map((project) => {
                    const completionPct =
                      project.totalTasksCount > 0
                        ? Math.min(
                            100,
                            Math.round(
                              (project.doneTasksCount /
                                project.totalTasksCount) *
                                100,
                            ),
                          )
                        : 0;
                    const visitedLabel = formatRelativeVisit(
                      project.lastVisitedAt,
                      isVietnamese,
                      t("dailyNews.recentProjects.justNow"),
                    );

                    return (
                      <Link
                        key={project.projectId}
                        to={`/projects/${project.projectId}`}
                        className="group flex items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-surface-elevated"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated text-accent">
                            <LayersIcon className="size-4" />
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate text-[13px] font-medium text-foreground group-hover:text-white">
                              {project.name}
                            </span>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                              {project.activeSprint ? (
                                <span className="text-emerald-400">
                                  {t(
                                    "dailyNews.recentProjects.activeSprintStatus",
                                    { name: project.activeSprint.name },
                                  )}
                                </span>
                              ) : (
                                <span>
                                  {t("dailyNews.recentProjects.noActiveSprint")}
                                </span>
                              )}
                              <span>·</span>
                              <span title={format(new Date(project.lastVisitedAt), "PPpp")}>
                                {visitedLabel}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <div className="flex flex-col items-end gap-1">
                            <span className="font-mono text-[11px] text-foreground-secondary tabular-nums">
                              <span className="font-medium text-emerald-400">
                                {project.doneTasksCount}
                              </span>
                              /{project.totalTasksCount}{" "}
                              {t("dailyNews.recentProjects.doneUnit")}
                            </span>
                            <div className="h-1 w-14 overflow-hidden rounded-full bg-white/[0.08]">
                              <div
                                className="h-full rounded-full bg-emerald-400 transition-all"
                                style={{ width: `${completionPct}%` }}
                              />
                            </div>
                          </div>
                          <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};
