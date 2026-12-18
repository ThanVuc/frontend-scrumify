import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import {
  ActivityIcon,
  CalendarIcon,
  CheckCircle2Icon,
  ClockIcon,
  HistoryIcon,
  LayersIcon,
  ListTodoIcon,
  TargetIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import { ApiErrorState } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { StatisticKpiCard, StatisticLoadingSkeleton } from "../components";
import { useActiveSprintStatistic } from "../hooks";
import {
  formatDateRange,
  formatHours,
  formatPercent,
  formatShortDate,
  getStatisticErrorCode,
} from "../utils";

export const SprintStatisticPage = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const { id } = useParams<{ id: string }>();
  const projectId = id ?? "";

  const { data, isLoading, isError, error, refetch } =
    useActiveSprintStatistic(projectId);

  if (isLoading) {
    return <StatisticLoadingSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="mx-auto w-full max-w-6xl px-6 py-5">
        <ApiErrorState
          errorCode={getStatisticErrorCode(error)}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (!data.hasActiveSprint || !data.sprint || !data.kpis) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-5">
        <header className="flex flex-col gap-1 border-b border-border pb-4">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {t("statistics.sprint.title")}
          </h1>
          <p className="text-xs text-muted-foreground">
            {t("statistics.sprint.subtitle")}
          </p>
        </header>

        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-elevated text-muted-foreground">
            <ActivityIcon className="size-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            {t("statistics.sprint.emptyTitle")}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {t("statistics.sprint.emptyDescription")}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-5 gap-1.5"
            nativeButton={false}
            render={<Link to={`/projects/${projectId}/statistics/history`} />}
          >
            <HistoryIcon className="size-3.5" />
            <span>{t("statistics.sprint.viewHistoryCta")}</span>
          </Button>
        </div>
      </div>
    );
  }

  const { sprint, kpis, burndown, pbiProgress, taskStatusDistribution } = data;

  const burndownChartConfig: ChartConfig = {
    idealRemainingSp: {
      label: t("statistics.sprint.burndown.ideal"),
      color: "#71717a",
    },
    actualRemainingSp: {
      label: t("statistics.sprint.burndown.actual"),
      color: "#6366f1",
    },
  };

  const workTypeChartConfig: ChartConfig = {
    estimatedHours: {
      label: t("statistics.common.estimated"),
      color: "#3f3f46",
    },
    actualHours: {
      label: t("statistics.common.actual"),
      color: "#38bdf8",
    },
  };

  const dailyLoggedChartConfig: ChartConfig = {
    loggedHours: {
      label: t("statistics.sprint.dailyHours.logged"),
      color: "#34d399",
    },
  };

  const burndownData = burndown.map((point) => ({
    ...point,
    dayLabel: t("statistics.common.dayLabel", { day: point.dayNumber }),
    shortDate: formatShortDate(point.date, locale),
  }));

  const workTypeData = data.estimatedVsActualByWorkType.map((item) => ({
    ...item,
    label: t(`tasks.workTypes.${item.workType}`, {
      defaultValue: item.workType,
    }),
  }));

  const dailyHoursData = (data.dailyLoggedHours?.days ?? []).map((item) => ({
    ...item,
    dayLabel: `D${item.dayNumber}`,
    shortDate: formatShortDate(item.date, locale),
  }));

  const totalTasks = taskStatusDistribution?.totalTasksCount ?? 0;
  const statusSegments = taskStatusDistribution
    ? [
        {
          key: "todo",
          label: t("pbi.status.TODO"),
          count: taskStatusDistribution.todoCount,
          colorClass: "bg-zinc-500",
        },
        {
          key: "inProgress",
          label: t("pbi.status.INPROGRESS"),
          count: taskStatusDistribution.inProgressCount,
          colorClass: "bg-sky-400",
        },
        {
          key: "inReview",
          label: t("pbi.status.INREVIEW"),
          count: taskStatusDistribution.inReviewCount,
          colorClass: "bg-amber-400",
        },
        {
          key: "done",
          label: t("pbi.status.DONE"),
          count: taskStatusDistribution.doneCount,
          colorClass: "bg-emerald-400",
        },
      ]
    : [];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-5">
      <header className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {sprint.name}
            </h1>
            <span className="rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              {sprint.code}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {t("statistics.sprint.activeBadge")}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {formatDateRange(sprint.startDate, sprint.endDate, locale)}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-lg border border-border bg-surface px-3 py-1.5 font-mono text-xs text-foreground-secondary sm:self-auto">
          <CalendarIcon className="size-3.5 text-muted-foreground" />
          <span>
            {t("statistics.sprint.dayProgress", {
              current: sprint.currentDay,
              total: sprint.totalDays,
            })}
          </span>
        </div>
      </header>

      <section
        aria-label={t("statistics.sprint.kpisAria")}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatisticKpiCard
          label={t("statistics.sprint.kpis.totalSp")}
          value={kpis.totalStoryPoints}
          unit={t("statistics.common.spUnit")}
          icon={TargetIcon}
        />
        <StatisticKpiCard
          label={t("statistics.sprint.kpis.completedSp")}
          value={kpis.completedStoryPoints}
          unit={t("statistics.common.spUnit")}
          subtext={t("statistics.sprint.kpis.completedSpSub", {
            percent: formatPercent(kpis.completedStoryPointsPercentage),
          })}
          icon={CheckCircle2Icon}
          accentClassName="text-emerald-400"
          valueClassName="text-emerald-400"
        />
        <StatisticKpiCard
          label={t("statistics.sprint.kpis.tasksCompleted")}
          value={`${kpis.completedTasksCount} / ${kpis.totalTasksCount}`}
          subtext={t("statistics.sprint.kpis.tasksCompletedSub", {
            percent: formatPercent(kpis.completedTasksPercentage),
          })}
          icon={ListTodoIcon}
          accentClassName="text-sky-400"
        />
        <StatisticKpiCard
          label={t("statistics.sprint.kpis.totalLoggedHours")}
          value={formatHours(kpis.totalLoggedHours)}
          subtext={t("statistics.sprint.kpis.estimatedSub", {
            hours: formatHours(kpis.totalEstimatedHours),
          })}
          icon={ClockIcon}
          accentClassName="text-indigo-400"
        />
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {t("statistics.sprint.burndown.title")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("statistics.sprint.burndown.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-zinc-400" />
              <span>{t("statistics.sprint.burndown.ideal")}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-foreground-secondary">
              <span className="h-0.5 w-4 rounded-full bg-indigo-500" />
              <span>{t("statistics.sprint.burndown.actual")}</span>
            </span>
          </div>
        </div>

        {burndownData.length === 0 ? (
          <p className="py-10 text-center text-xs text-muted-foreground">
            {t("statistics.common.noData")}
          </p>
        ) : (
          <ChartContainer config={burndownChartConfig} className="h-64 w-full">
            <LineChart
              data={burndownData}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(255,255,255,0.06)"
              />
              <XAxis
                dataKey="dayLabel"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={11}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={32}
                fontSize={11}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) => {
                      const row = payload?.[0]?.payload as
                        | (typeof burndownData)[number]
                        | undefined;
                      return row ? `${row.dayLabel} (${row.shortDate})` : "";
                    }}
                  />
                }
              />
              <Line
                type="linear"
                dataKey="idealRemainingSp"
                stroke="var(--color-idealRemainingSp)"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="actualRemainingSp"
                stroke="var(--color-actualRemainingSp)"
                strokeWidth={2.5}
                connectNulls={false}
                dot={{ r: 3, fill: "var(--color-actualRemainingSp)" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                {t("statistics.sprint.pbiProgress.title")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("statistics.sprint.pbiProgress.subtitle")}
              </p>
            </div>
            <LayersIcon className="size-4 text-muted-foreground" />
          </div>

          {pbiProgress ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-semibold text-foreground tabular-nums">
                  {pbiProgress.completedCount} / {pbiProgress.totalCount}
                </span>
                <span className="font-mono text-sm font-medium text-emerald-400 tabular-nums">
                  {formatPercent(pbiProgress.completionPercentage)}
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(0, pbiProgress.completionPercentage))}%`,
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {t("statistics.sprint.pbiProgress.completed", {
                    count: pbiProgress.completedCount,
                  })}
                </span>
                <span>
                  {t("statistics.sprint.pbiProgress.remaining", {
                    count: pbiProgress.remainingCount,
                  })}
                </span>
              </div>
            </div>
          ) : (
            <p className="py-6 text-center text-xs text-muted-foreground">
              {t("statistics.common.noData")}
            </p>
          )}
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                {t("statistics.sprint.taskStatus.title")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("statistics.sprint.taskStatus.subtitle")}
              </p>
            </div>
            <span className="rounded-md bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
              {t("statistics.sprint.taskStatus.total", { count: totalTasks })}
            </span>
          </div>

          {totalTasks === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              {t("statistics.common.noData")}
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-elevated">
                {statusSegments.map((seg) => {
                  const pct = (seg.count / totalTasks) * 100;
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={seg.key}
                      className={seg.colorClass}
                      style={{ width: `${pct}%` }}
                      title={`${seg.label}: ${seg.count}`}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {statusSegments.map((seg) => (
                  <div
                    key={seg.key}
                    className="flex flex-col gap-1 rounded-lg border border-border bg-surface-elevated/60 px-3 py-2"
                  >
                    <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span
                        className={`size-2 rounded-full ${seg.colorClass}`}
                      />
                      <span className="truncate">{seg.label}</span>
                    </span>
                    <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                      {seg.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                {t("statistics.sprint.workTypeHours.title")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("statistics.sprint.workTypeHours.subtitle")}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2.5 rounded-sm bg-zinc-600" />
                <span>{t("statistics.common.estimated")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-foreground-secondary">
                <span className="size-2.5 rounded-sm bg-sky-400" />
                <span>{t("statistics.common.actual")}</span>
              </span>
            </div>
          </div>

          {workTypeData.length === 0 ? (
            <p className="py-10 text-center text-xs text-muted-foreground">
              {t("statistics.common.noData")}
            </p>
          ) : (
            <ChartContainer
              config={workTypeChartConfig}
              className="h-56 w-full"
            >
              <BarChart
                data={workTypeData}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(255,255,255,0.06)"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  fontSize={11}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={32}
                  fontSize={11}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="estimatedHours"
                  fill="var(--color-estimatedHours)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="actualHours"
                  fill="var(--color-actualHours)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                {t("statistics.sprint.dailyHours.title")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("statistics.sprint.dailyHours.subtitle")}
              </p>
            </div>
            {data.dailyLoggedHours && (
              <span className="rounded-md border border-border bg-surface-elevated px-2.5 py-1 font-mono text-[11px] text-emerald-400 tabular-nums">
                {t("statistics.sprint.dailyHours.avgPerDay", {
                  hours: formatHours(data.dailyLoggedHours.averageHoursPerDay),
                })}
              </span>
            )}
          </div>

          {dailyHoursData.length === 0 ? (
            <p className="py-10 text-center text-xs text-muted-foreground">
              {t("statistics.common.noData")}
            </p>
          ) : (
            <ChartContainer
              config={dailyLoggedChartConfig}
              className="h-56 w-full"
            >
              <BarChart
                data={dailyHoursData}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(255,255,255,0.06)"
                />
                <XAxis
                  dataKey="dayLabel"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  fontSize={11}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={32}
                  fontSize={11}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, payload) => {
                        const row = payload?.[0]?.payload as
                          | (typeof dailyHoursData)[number]
                          | undefined;
                        return row ? `${row.dayLabel} (${row.shortDate})` : "";
                      }}
                    />
                  }
                />
                <Bar
                  dataKey="loggedHours"
                  fill="var(--color-loggedHours)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </section>
      </div>
    </div>
  );
};
