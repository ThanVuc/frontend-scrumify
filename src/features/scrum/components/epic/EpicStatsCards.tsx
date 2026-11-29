import { useTranslation } from "react-i18next";
import { LayersIcon, ListChecksIcon, PieChartIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { EpicStatistic } from "../../types";

type EpicStatsCardsProps = {
  statistic: EpicStatistic;
};

export const EpicStatsCards = ({ statistic }: EpicStatsCardsProps) => {
  const { t } = useTranslation();
  const completionPct = Math.round(statistic.overallCompletion);

  const cards = [
    {
      id: "total-epics",
      label: t("epic.list.stats.totalEpicsLabel"),
      value: t("epic.list.stats.activeCount", { count: statistic.totalEpics }),
      icon: LayersIcon,
      iconClass: "text-info",
    },
    {
      id: "total-pbis",
      label: t("epic.list.stats.totalPbisLabel"),
      value: t("epic.list.stats.pbisCount", { count: statistic.totalPBIs }),
      icon: ListChecksIcon,
      iconClass: "text-sky-400",
    },
    {
      id: "overall-completion",
      label: t("epic.list.stats.overallCompletionLabel"),
      value: t("epic.list.stats.progressPct", { percent: completionPct }),
      icon: PieChartIcon,
      iconClass: "text-emerald-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <Card
            key={card.id}
            className="rounded-xl border border-border bg-surface py-0 shadow-none ring-0"
          >
            <CardContent className="flex items-center gap-3.5 p-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-white/[0.04]">
                <Icon className={`size-4 ${card.iconClass}`} />
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {card.label}
                </span>
                <span className="block truncate text-lg font-semibold tracking-tight text-foreground">
                  {card.value}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
