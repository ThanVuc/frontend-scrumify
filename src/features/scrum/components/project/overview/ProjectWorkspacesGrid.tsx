import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  ChartNoAxesCombinedIcon,
  ChevronRightIcon,
  CirclePlayIcon,
  Columns3Icon,
  HistoryIcon,
  LayersIcon,
  ListChecksIcon,
  ListIcon,
  ListTodoIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ProjectDetailResponse } from "../../../types";

type WorkspaceCardItem = {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  icon: LucideIcon;
  iconClass: string;
  badge?: string;
  badgeClass?: string;
};

type WorkspaceGroup = {
  id: string;
  title: string;
  items: WorkspaceCardItem[];
};

type ProjectWorkspacesGridProps = {
  project: ProjectDetailResponse;
};

export const ProjectWorkspacesGrid = ({
  project,
}: ProjectWorkspacesGridProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const basePath = `/projects/${project.id}`;

  const groups: WorkspaceGroup[] = [
    {
      id: "sprints",
      title: t("projectNav.sprints"),
      items: [
        {
          id: "active-sprint",
          title: t("projectOverview.workspaces.activeSprintTitle"),
          subtitle: project.activeSprint
            ? t("projectOverview.workspaces.activeSprintActiveSubtitle", {
                name: project.activeSprint.name,
              })
            : t("projectOverview.workspaces.activeSprintEmptySubtitle"),
          path: `${basePath}/sprints/active`,
          icon: CirclePlayIcon,
          iconClass: "text-emerald-400",
          badge: project.activeSprint
            ? t("projectOverview.workspaces.activeSprintBadge")
            : undefined,
          badgeClass:
            "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
        },
        {
          id: "sprints",
          title: t("projectOverview.workspaces.sprintsTitle"),
          subtitle: project.activeSprint
            ? t("projectOverview.workspaces.sprintsActiveSubtitle", {
                name: project.activeSprint.name,
              })
            : t("projectOverview.workspaces.sprintsDefaultSubtitle"),
          path: `${basePath}/sprints`,
          icon: Columns3Icon,
          iconClass: "text-sky-400",
        },
        {
          id: "action-items",
          title: t("projectOverview.workspaces.actionItemsTitle"),
          subtitle: t("projectOverview.workspaces.actionItemsSubtitle"),
          path: `${basePath}/retrospective/action-items`,
          icon: ListChecksIcon,
          iconClass: "text-amber-400",
        },
      ],
    },
    {
      id: "backlog",
      title: t("projectNav.productBacklog"),
      items: [
        {
          id: "backlog",
          title: t("projectOverview.workspaces.backlogTitle"),
          subtitle: t("projectOverview.workspaces.backlogSubtitle", {
            count: project.pbiStatistic.backlogTotal,
          }),
          path: `${basePath}/pbis`,
          icon: ListIcon,
          iconClass: "text-indigo-400",
        },
        {
          id: "tasks",
          title: t("projectOverview.workspaces.tasksTitle"),
          subtitle: t("projectOverview.workspaces.tasksSubtitle"),
          path: `${basePath}/tasks`,
          icon: ListTodoIcon,
          iconClass: "text-indigo-400",
          badge:
            project.pbiStatistic.debtTotal > 0
              ? t("projectOverview.workspaces.debtBadge", {
                  count: project.pbiStatistic.debtTotal,
                })
              : undefined,
        },
        {
          id: "epics",
          title: t("projectOverview.workspaces.epicsTitle"),
          subtitle: t("projectOverview.workspaces.epicsSubtitle"),
          path: `${basePath}/epics`,
          icon: LayersIcon,
          iconClass: "text-violet-400",
        },
      ],
    },
    {
      id: "insights",
      title: t("projectNav.statistics"),
      items: [
        {
          id: "sprint-statistics",
          title: t("projectOverview.workspaces.sprintStatisticsTitle"),
          subtitle: t("projectOverview.workspaces.sprintStatisticsSubtitle"),
          path: `${basePath}/statistics/sprint`,
          icon: ChartNoAxesCombinedIcon,
          iconClass: "text-indigo-400",
        },
        {
          id: "sprint-history",
          title: t("projectOverview.workspaces.sprintHistoryTitle"),
          subtitle: t("projectOverview.workspaces.sprintHistorySubtitle"),
          path: `${basePath}/statistics/history`,
          icon: HistoryIcon,
          iconClass: "text-cyan-400",
        },
        {
          id: "my-statistics",
          title: t("projectOverview.workspaces.myStatisticsTitle"),
          subtitle: t("projectOverview.workspaces.myStatisticsSubtitle"),
          path: `${basePath}/statistics/me`,
          icon: UserIcon,
          iconClass: "text-pink-400",
        },
      ],
    },
  ];

  const totalAreasCount = groups.reduce(
    (sum, group) => sum + group.items.length,
    0,
  );

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t("projectOverview.workspaces.heading")}
        </h2>
        <span className="text-xs text-muted-foreground">
          {t("projectOverview.workspaces.areasCount", {
            count: totalAreasCount,
          })}
        </span>
      </div>

      <div className="space-y-4">
        {groups.map((group) => (
          <div key={group.id} className="space-y-2">
            <h3 className="text-xs font-medium text-foreground-secondary">
              {group.title}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((workspace) => {
                const Icon = workspace.icon;

                return (
                  <Card
                    key={workspace.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => navigate(workspace.path)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        navigate(workspace.path);
                      }
                    }}
                    className="cursor-pointer rounded-xl border border-border bg-surface py-0 shadow-none ring-0 transition-all hover:border-foreground/15 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <CardContent className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-white/[0.04]">
                          <Icon className={cn("size-4", workspace.iconClass)} />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-foreground">
                              {workspace.title}
                            </span>
                            {workspace.badge && (
                              <span
                                className={cn(
                                  "shrink-0 rounded-full border border-border bg-white/[0.05] px-2 py-0.5 text-[11px] leading-none font-medium text-foreground-subtle",
                                  workspace.badgeClass,
                                )}
                              >
                                {workspace.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {workspace.subtitle}
                          </p>
                        </div>
                      </div>

                      <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
