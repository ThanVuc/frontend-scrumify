import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";
import {
  CheckCircle2Icon,
  ClockIcon,
  GaugeIcon,
  ScaleIcon,
  ShieldCheckIcon,
  UserIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { ApiErrorState } from "@/components/common";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { StatisticKpiCard, StatisticLoadingSkeleton } from "../components";
import { useMyStatistic } from "../hooks";
import { MY_STATISTIC_RANGE, type MyStatisticRange } from "../types";
import {
  formatBiasHours,
  formatHours,
  formatPercent,
  getStatisticErrorCode,
} from "../utils";

const RANGE_OPTIONS: ReadonlyArray<{
  value: MyStatisticRange;
  labelKey:
    | "statistics.me.ranges.all"
    | "statistics.me.ranges.last3"
    | "statistics.me.ranges.last5";
}> = [
  { value: MY_STATISTIC_RANGE.ALL, labelKey: "statistics.me.ranges.all" },
  { value: MY_STATISTIC_RANGE.LAST_3, labelKey: "statistics.me.ranges.last3" },
  { value: MY_STATISTIC_RANGE.LAST_5, labelKey: "statistics.me.ranges.last5" },
];

const parseRangeParam = (raw: string | null): MyStatisticRange => {
  if (raw === MY_STATISTIC_RANGE.LAST_3) return MY_STATISTIC_RANGE.LAST_3;
  if (raw === MY_STATISTIC_RANGE.LAST_5) return MY_STATISTIC_RANGE.LAST_5;
  return MY_STATISTIC_RANGE.ALL;
};

export const MyStatisticPage = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const projectId = id ?? "";

  const [searchParams, setSearchParams] = useSearchParams();
  const range = parseRangeParam(searchParams.get("range"));

  const { data, isLoading, isError, error, refetch } = useMyStatistic(
    projectId,
    range,
  );

  const handleRangeChange = (nextRange: MyStatisticRange) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("range", nextRange);
    setSearchParams(nextParams, { replace: true });
  };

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

  const {
    kpis,
    accuracyTrend,
    estimationBreakdown,
    estimatedVsActualBySprint,
    completionSummary,
  } = data;

  const isEmpty = data.sprintsCount === 0 && kpis.completedTasksCount === 0;

  const accuracyChartConfig: ChartConfig = {
    accuracyPercentage: {
      label: t("statistics.me.accuracyTrend.seriesLabel"),
      color: "#6366f1",
    },
  };

  const breakdownChartConfig: ChartConfig = {
    accurate: {
      label: t("statistics.me.breakdown.accurate"),
      color: "#34d399",
    },
    underestimated: {
      label: t("statistics.me.breakdown.underestimated"),
      color: "#fbbf24",
    },
    overestimated: {
      label: t("statistics.me.breakdown.overestimated"),
      color: "#38bdf8",
    },
  };

  const sprintHoursChartConfig: ChartConfig = {
    estimatedHours: {
      label: t("statistics.common.estimated"),
      color: "#3f3f46",
    },
    actualHours: {
      label: t("statistics.common.actual"),
      color: "#6366f1",
    },
  };

  const breakdownData = [
    {
      key: "accurate",
      name: t("statistics.me.breakdown.accurate"),
      value: estimationBreakdown.accurateCount,
      percentage: estimationBreakdown.accuratePercentage,
      color: "#34d399",
      dotClass: "bg-emerald-400",
    },
    {
      key: "underestimated",
      name: t("statistics.me.breakdown.underestimated"),
      value: estimationBreakdown.underestimatedCount,
      percentage: estimationBreakdown.underestimatedPercentage,
      color: "#fbbf24",
      dotClass: "bg-amber-400",
    },
    {
      key: "overestimated",
      name: t("statistics.me.breakdown.overestimated"),
      value: estimationBreakdown.overestimatedCount,
      percentage: estimationBreakdown.overestimatedPercentage,
      color: "#38bdf8",
      dotClass: "bg-sky-400",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-5">
      <header className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {t("statistics.me.title")}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[10.5px] text-indigo-300">
              <ShieldCheckIcon className="size-3" />
              <span>{t("statistics.me.privateBadge")}</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("statistics.me.subtitle")}
          </p>
        </div>

        <div
          role="group"
          aria-label={t("statistics.me.rangeAria")}
          className="inline-flex self-start rounded-lg border border-border bg-surface p-0.5 sm:self-auto"
        >
          {RANGE_OPTIONS.map((option) => {
            const isActive = range === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleRangeChange(option.value)}
                className={cn(
                  "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-surface-elevated text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t(option.labelKey)}
              </button>
            );
          })}
        </div>
      </header>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-elevated text-muted-foreground">
            <UserIcon className="size-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            {t("statistics.me.emptyTitle")}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {t("statistics.me.emptyDescription")}
          </p>
        </div>
      ) : (
        <>
          <section
            aria-label={t("statistics.me.kpisAria")}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <StatisticKpiCard
              label={t("statistics.me.kpis.completedTasks")}
              value={kpis.completedTasksCount}
              icon={CheckCircle2Icon}
              accentClassName="text-emerald-400"
            />
            <StatisticKpiCard
              label={t("statistics.me.kpis.totalLoggedHours")}
              value={formatHours(kpis.totalLoggedHours)}
              icon={ClockIcon}
              accentClassName="text-sky-400"
            />
            <StatisticKpiCard
              label={t("statistics.me.kpis.estimateAccuracy")}
              value={formatPercent(kpis.estimateAccuracyPercentage)}
              tooltip={t("statistics.me.kpis.accuracyTooltip")}
              icon={GaugeIcon}
              accentClassName="text-indigo-400"
              valueClassName="text-indigo-300"
            />
            <StatisticKpiCard
              label={t("statistics.me.kpis.estimationBias")}
              value={formatBiasHours(kpis.estimationBiasHours)}
              subtext={
                kpis.estimationBiasHours > 0
                  ? t("statistics.me.kpis.biasOver")
                  : kpis.estimationBiasHours < 0
                    ? t("statistics.me.kpis.biasUnder")
                    : t("statistics.me.kpis.biasBalanced")
              }
              icon={ScaleIcon}
              accentClassName="text-amber-400"
            />
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {t("statistics.me.accuracyTrend.title")}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {t("statistics.me.accuracyTrend.subtitle")}
                </p>
              </div>

              {accuracyTrend.length === 0 ? (
                <p className="py-10 text-center text-xs text-muted-foreground">
                  {t("statistics.common.noData")}
                </p>
              ) : (
                <ChartContainer
                  config={accuracyChartConfig}
                  className="h-56 w-full"
                >
                  <LineChart
                    data={accuracyTrend}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(255,255,255,0.06)"
                    />
                    <XAxis
                      dataKey="sprintName"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      fontSize={11}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tickLine={false}
                      axisLine={false}
                      width={34}
                      fontSize={11}
                      tickFormatter={(val: number) => `${val}%`}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="accuracyPercentage"
                      stroke="var(--color-accuracyPercentage)"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: "var(--color-accuracyPercentage)" }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ChartContainer>
              )}
            </section>

            <section className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    {t("statistics.me.breakdown.title")}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {t("statistics.me.breakdown.subtitle")}
                  </p>
                </div>
                <span className="rounded-md bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                  {t("statistics.me.breakdown.evaluatedCount", {
                    count: estimationBreakdown.evaluatedTasksCount,
                  })}
                </span>
              </div>

              {estimationBreakdown.evaluatedTasksCount === 0 ? (
                <p className="py-10 text-center text-xs text-muted-foreground">
                  {t("statistics.me.breakdown.noEvaluated")}
                </p>
              ) : (
                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
                  <ChartContainer
                    config={breakdownChartConfig}
                    className="mx-auto aspect-square h-44 w-44"
                  >
                    <PieChart>
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Pie
                        data={breakdownData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={46}
                        outerRadius={70}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {breakdownData.map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>

                  <div className="flex flex-col gap-2.5">
                    {breakdownData.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/60 px-3 py-2 text-xs"
                      >
                        <span className="flex items-center gap-2 text-foreground-secondary">
                          <span
                            className={`size-2.5 rounded-full ${item.dotClass}`}
                          />
                          <span>{item.name}</span>
                        </span>
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          {item.value} ({formatPercent(item.percentage)})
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
                    {t("statistics.me.sprintHours.title")}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {t("statistics.me.sprintHours.subtitle")}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2.5 rounded-sm bg-zinc-600" />
                    <span>{t("statistics.common.estimated")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-foreground-secondary">
                    <span className="size-2.5 rounded-sm bg-indigo-500" />
                    <span>{t("statistics.common.actual")}</span>
                  </span>
                </div>
              </div>

              {estimatedVsActualBySprint.length === 0 ? (
                <p className="py-10 text-center text-xs text-muted-foreground">
                  {t("statistics.common.noData")}
                </p>
              ) : (
                <ChartContainer
                  config={sprintHoursChartConfig}
                  className="h-56 w-full"
                >
                  <BarChart
                    data={estimatedVsActualBySprint}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(255,255,255,0.06)"
                    />
                    <XAxis
                      dataKey="sprintName"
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

            <section className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {t("statistics.me.completionSummary.title")}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {t("statistics.me.completionSummary.subtitle")}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">
                    {t("statistics.me.completionSummary.avgHoursPerTask")}
                  </span>
                  <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                    {formatHours(completionSummary.averageHoursPerTask)}
                  </span>
                </div>

                <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {t("statistics.me.completionSummary.finishedWithinSprint")}
                    </span>
                    <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                      {completionSummary.finishedWithinSprintCount} /{" "}
                      {completionSummary.totalCompletedTasksCount} (
                      {formatPercent(
                        completionSummary.finishedWithinSprintPercentage,
                      )}
                      )
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{
                        width: `${Math.min(100, Math.max(0, completionSummary.finishedWithinSprintPercentage))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">
                    {t("statistics.me.completionSummary.mostAccurateSprint")}
                  </span>
                  <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                    {completionSummary.mostAccurateSprintName
                      ? `${completionSummary.mostAccurateSprintName} (${formatPercent(completionSummary.mostAccurateSprintPercentage)})`
                      : t("statistics.common.none")}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
};
