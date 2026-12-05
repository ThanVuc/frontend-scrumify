import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import type { SprintStatistic } from "../../types";

type SprintStatsCardsProps = {
  statistic: SprintStatistic;
  activeDaysLeft: number | null;
};

export const SprintStatsCards = ({
  statistic,
  activeDaysLeft,
}: SprintStatsCardsProps) => {
  const { t } = useTranslation();

  const cards = [
    {
      id: "active-velocity",
      label: t("sprint.list.stats.activeVelocity"),
      value: statistic.activeVelocity,
      suffix: t("sprint.list.stats.spInProgress"),
      suffixClass: "text-sky-400",
    },
    {
      id: "sprint-pace",
      label: t("sprint.list.stats.sprintPace"),
      value: `${Math.round(statistic.pace)}%`,
      suffix:
        activeDaysLeft !== null
          ? t("sprint.list.stats.daysLeft", { count: activeDaysLeft })
          : undefined,
      suffixClass: "text-muted-foreground",
    },
    {
      id: "completed-pbis",
      label: t("sprint.list.stats.completedPbis"),
      value: statistic.completedPBIsCount,
      suffix: t("sprint.list.stats.acrossCycles"),
      suffixClass: "text-muted-foreground",
    },
    {
      id: "avg-commitment",
      label: t("sprint.list.stats.avgCommitment"),
      value: Number(statistic.avgCommitment.toFixed(1)),
      suffix: t("sprint.list.stats.spPerSprint"),
      suffixClass: "text-muted-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card
          key={card.id}
          className="rounded-xl border border-border bg-surface py-0 shadow-none ring-0"
        >
          <CardContent className="space-y-1.5 p-4">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {card.label}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-semibold tracking-tight text-foreground">
                {card.value}
              </span>
              {card.suffix && (
                <span className={`text-xs font-medium ${card.suffixClass}`}>
                  {card.suffix}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
