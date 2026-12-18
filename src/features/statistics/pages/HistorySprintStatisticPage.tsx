import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";
import {
  CheckCircle2Icon,
  ClipboardListIcon,
  ClockIcon,
  HistoryIcon,
  LockIcon,
  TrendingUpIcon,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ApiErrorState } from "@/components/common";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { StatisticKpiCard, StatisticLoadingSkeleton } from "../components";
import { useHistorySprintStatistic } from "../hooks";
import {
  formatDateRange,
  formatHours,
  formatPercent,
  getStatisticErrorCode,
} from "../utils";

export const HistorySprintStatisticPage = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const { id } = useParams<{ id: string }>();
  const projectId = id ?? "";

  const [searchParams, setSearchParams] = useSearchParams();
  const sprintIdParam = searchParams.get("sprintId") ?? undefined;

  const { data, isLoading, isError, error, refetch } =
    useHistorySprintStatistic(projectId, sprintIdParam);

  const handleSelectSprint = (nextSprintId: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextSprintId) {
      nextParams.set("sprintId", nextSprintId);
    } else {
      nextParams.delete("sprintId");
    }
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

  if (data.completedSprints.length === 0 || !data.selectedSprint) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-5">
        <header className="flex flex-col gap-1 border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {t("statistics.history.title")}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground">
              <LockIcon className="size-3" />
              <span>{t("statistics.history.readOnlyBadge")}</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("statistics.history.subtitle")}
          </p>
        </header>

        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-elevated text-muted-foreground">
            <HistoryIcon className="size-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            {t("statistics.history.emptyTitle")}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {t("statistics.history.emptyDescription")}
          </p>
        </div>
      </div>
    );
  }

  const { velocity, completedSprints, selectedSprint } = data;

  const velocityChartConfig: ChartConfig = {
    committedSp: {
      label: t("statistics.history.velocity.committed"),
      color: "#3f3f46",
    },
    deliveredSp: {
      label: t("statistics.history.velocity.delivered"),
      color: "#34d399",
    },
  };

  const hoursDelta =
    selectedSprint.loggedHours - selectedSprint.estimatedHours;
  const maxHours = Math.max(
    selectedSprint.estimatedHours,
    selectedSprint.loggedHours,
    1,
  );
  const maxSp = Math.max(
    selectedSprint.committedSp,
    selectedSprint.deliveredSp,
    1,
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-5">
      <header className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {t("statistics.history.title")}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground">
              <LockIcon className="size-3" />
              <span>{t("statistics.history.readOnlyBadge")}</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("statistics.history.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="history-sprint-selector"
            className="text-xs text-muted-foreground"
          >
            {t("statistics.history.sprintLabel")}
          </label>
          <select
            id="history-sprint-selector"
            value={selectedSprint.sprintId}
            onChange={(event) => handleSelectSprint(event.target.value)}
            className="h-8 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none"
          >
            {completedSprints.map((item, idx) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {idx === 0 ? ` · ${t("statistics.history.mostRecent")}` : ""} (
                {formatDateRange(item.startDate, item.endDate, locale)})
              </option>
            ))}
          </select>
        </div>
      </header>

      <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {t("statistics.history.velocity.title")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("statistics.history.velocity.subtitle", {
                avg: velocity.averageVelocitySp.toFixed(1),
              })}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <span className="size-2.5 rounded-sm border border-white/15 bg-zinc-700" />
              <span>{t("statistics.history.velocity.committed")}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-foreground-secondary">
              <span className="size-2.5 rounded-sm bg-emerald-400" />
              <span>{t("statistics.history.velocity.delivered")}</span>
            </span>
          </div>
        </div>

        <ChartContainer config={velocityChartConfig} className="h-60 w-full">
          <BarChart
            data={velocity.sprints}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            onClick={(state) => {
              const activeIndex =
                typeof state?.activeTooltipIndex === "number"
                  ? state.activeTooltipIndex
                  : -1;
              const clicked = velocity.sprints[activeIndex];
              if (clicked) {
                handleSelectSprint(clicked.sprintId);
              }
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(255,255,255,0.06)"
            />
            <XAxis
              dataKey="name"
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
              dataKey="committedSp"
              fill="var(--color-committedSp)"
              radius={[4, 4, 0, 0]}
              className="cursor-pointer"
            />
            <Bar
              dataKey="deliveredSp"
              fill="var(--color-deliveredSp)"
              radius={[4, 4, 0, 0]}
              className="cursor-pointer"
            />
          </BarChart>
        </ChartContainer>
      </section>

      <div className="flex items-center justify-between pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-sm font-semibold text-foreground">
            {t("statistics.history.detailsHeading", {
              name: selectedSprint.name,
            })}
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            {formatDateRange(
              selectedSprint.startDate,
              selectedSprint.endDate,
              locale,
            )}
          </span>
        </div>
        <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
          {t("statistics.history.completedBadge")}
        </span>
      </div>

      <section
        aria-label={t("statistics.history.kpisAria")}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatisticKpiCard
          label={t("statistics.history.kpis.committedSp")}
          value={selectedSprint.committedSp}
          unit={t("statistics.common.spUnit")}
          icon={ClipboardListIcon}
        />
        <StatisticKpiCard
          label={t("statistics.history.kpis.deliveredSp")}
          value={selectedSprint.deliveredSp}
          unit={t("statistics.common.spUnit")}
          icon={CheckCircle2Icon}
          accentClassName="text-emerald-400"
          valueClassName="text-emerald-400"
        />
        <StatisticKpiCard
          label={t("statistics.history.kpis.deliveryRate")}
          value={formatPercent(selectedSprint.deliveryRatePercentage)}
          icon={TrendingUpIcon}
          accentClassName="text-sky-400"
        />
        <StatisticKpiCard
          label={t("statistics.history.kpis.loggedHours")}
          value={formatHours(selectedSprint.loggedHours)}
          subtext={t("statistics.history.kpis.estimatedSub", {
            hours: formatHours(selectedSprint.estimatedHours),
          })}
          icon={ClockIcon}
          accentClassName="text-indigo-400"
        />
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {t("statistics.history.commitmentVsDelivered.title")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("statistics.history.commitmentVsDelivered.subtitle")}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {t("statistics.history.velocity.committed")}
                </span>
                <span className="font-mono font-medium text-foreground tabular-nums">
                  {selectedSprint.committedSp} {t("statistics.common.spUnit")}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                <div
                  className="h-full rounded-full bg-zinc-500"
                  style={{
                    width: `${(selectedSprint.committedSp / maxSp) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-400">
                  {t("statistics.history.velocity.delivered")}
                </span>
                <span className="font-mono font-medium text-emerald-400 tabular-nums">
                  {selectedSprint.deliveredSp} {t("statistics.common.spUnit")}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{
                    width: `${(selectedSprint.deliveredSp / maxSp) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-3">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-muted-foreground">
                {t("statistics.history.commitmentVsDelivered.pbiCompletion")}
              </span>
              <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                {selectedSprint.completedPbisCount} /{" "}
                {selectedSprint.committedPbisCount} (
                {formatPercent(selectedSprint.pbiCompletionPercentage)})
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-muted-foreground">
                {t("statistics.history.commitmentVsDelivered.taskCompletion")}
              </span>
              <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                {selectedSprint.completedTasksCount} /{" "}
                {selectedSprint.totalTasksCount} (
                {formatPercent(selectedSprint.taskCompletionPercentage)})
              </span>
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {t("statistics.history.effort.title")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("statistics.history.effort.subtitle")}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {t("statistics.common.estimated")}
                </span>
                <span className="font-mono font-medium text-foreground tabular-nums">
                  {formatHours(selectedSprint.estimatedHours)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                <div
                  className="h-full rounded-full bg-zinc-500"
                  style={{
                    width: `${(selectedSprint.estimatedHours / maxHours) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-sky-400">
                  {t("statistics.common.actual")}
                </span>
                <span className="font-mono font-medium text-sky-400 tabular-nums">
                  {formatHours(selectedSprint.loggedHours)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                <div
                  className="h-full rounded-full bg-sky-400"
                  style={{
                    width: `${(selectedSprint.loggedHours / maxHours) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
            <span className="text-muted-foreground">
              {t("statistics.history.effort.variance")}
            </span>
            <span className="font-mono font-medium text-foreground tabular-nums">
              {hoursDelta > 0 ? "+" : ""}
              {formatHours(hoursDelta)}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
