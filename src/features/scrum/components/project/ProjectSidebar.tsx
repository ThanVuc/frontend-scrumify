import { useTranslation } from "react-i18next";
import {
  BellIcon,
  ChartNoAxesCombinedIcon,
  CirclePlayIcon,
  Columns3Icon,
  HistoryIcon,
  LayoutGridIcon,
  LayersIcon,
  ListChecksIcon,
  ListIcon,
  ListTodoIcon,
  PlusIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { ScrumSidebarUserFooter } from "../ScrumSidebarUserFooter";

export const getProjectSectionTitleKey = (
  pathname: string,
  projectId: string,
) => {
  const basePath = `/projects/${projectId}`;

  if (pathname.startsWith(`${basePath}/pbis`)) {
    return "projectNav.allPbis" as const;
  }
  if (pathname.startsWith(`${basePath}/tasks`)) {
    return "projectNav.allTasks" as const;
  }
  if (pathname.startsWith(`${basePath}/epics`)) {
    return "projectNav.epics" as const;
  }
  if (pathname === `${basePath}/sprints/active`) {
    return "projectNav.activeSprint" as const;
  }
  if (
    pathname.startsWith(`${basePath}/sprints/`) &&
    pathname.endsWith("/retrospective")
  ) {
    return "projectNav.retrospective" as const;
  }
  if (pathname.startsWith(`${basePath}/sprints/`)) {
    return "projectNav.sprintHistory" as const;
  }
  if (pathname === `${basePath}/sprints`) {
    return "projectNav.allSprints" as const;
  }
  if (pathname.startsWith(`${basePath}/retrospective/action-items`)) {
    return "projectNav.actionItems" as const;
  }
  if (pathname.startsWith(`${basePath}/statistics/sprint`)) {
    return "projectNav.sprintStatistic" as const;
  }
  if (pathname.startsWith(`${basePath}/statistics/history`)) {
    return "projectNav.historySprintStatistic" as const;
  }
  if (pathname.startsWith(`${basePath}/statistics/me`)) {
    return "projectNav.myStatistic" as const;
  }
  if (pathname.startsWith(`${basePath}/statistics`)) {
    return "projectNav.statistics" as const;
  }

  return "projectNav.overview" as const;
};

type ProjectSidebarNavItem = {
  title: string;
  path: string;
  icon: LucideIcon;
  hasDot?: boolean;
  matchPrefix?: boolean;
};

type ProjectSidebarSection = {
  id: string;
  title: string;
  items: ProjectSidebarNavItem[];
};

type ProjectSidebarProps = {
  projectId: string;
  activePath: string;
  hasActiveSprint?: boolean;
  onSelectItem: (path: string) => void;
  onBackToProjects: () => void;
  onNewTask: () => void;
};

export const ProjectSidebar = ({
  projectId,
  activePath,
  hasActiveSprint,
  onSelectItem,
  onBackToProjects,
  onNewTask,
}: ProjectSidebarProps) => {
  const { t } = useTranslation();
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  const basePath = `/projects/${projectId}`;

  const overviewItem: ProjectSidebarNavItem = {
    title: t("projectNav.overview"),
    path: basePath,
    icon: LayoutGridIcon,
  };

  const sprintItems: ProjectSidebarNavItem[] = [
    {
      title: t("projectNav.activeSprint"),
      path: `${basePath}/sprints/active`,
      icon: CirclePlayIcon,
      hasDot: hasActiveSprint,
    },
    {
      title: t("projectNav.allSprints"),
      path: `${basePath}/sprints`,
      icon: Columns3Icon,
    },
    {
      title: t("projectNav.actionItems"),
      path: `${basePath}/retrospective/action-items`,
      icon: ListChecksIcon,
    },
  ];

  const backlogItems: ProjectSidebarNavItem[] = [
    {
      title: t("projectNav.allPbis"),
      path: `${basePath}/pbis`,
      icon: ListIcon,
      matchPrefix: true,
    },
    {
      title: t("projectNav.allTasks"),
      path: `${basePath}/tasks`,
      icon: ListTodoIcon,
      matchPrefix: true,
    },
    {
      title: t("projectNav.epics"),
      path: `${basePath}/epics`,
      icon: LayersIcon,
      matchPrefix: true,
    },
  ];

  const statisticsItems: ProjectSidebarNavItem[] = [
    {
      title: t("projectNav.sprintStatistic"),
      path: `${basePath}/statistics/sprint`,
      icon: ChartNoAxesCombinedIcon,
      matchPrefix: true,
    },
    {
      title: t("projectNav.historySprintStatistic"),
      path: `${basePath}/statistics/history`,
      icon: HistoryIcon,
      matchPrefix: true,
    },
    {
      title: t("projectNav.myStatistic"),
      path: `${basePath}/statistics/me`,
      icon: UserIcon,
      matchPrefix: true,
    },
  ];

  const workspaceSections: ProjectSidebarSection[] = [
    {
      id: "sprints",
      title: t("projectNav.sprints"),
      items: sprintItems,
    },
    {
      id: "backlog",
      title: t("projectNav.productBacklog"),
      items: backlogItems,
    },
    {
      id: "insights",
      title: t("projectNav.statistics"),
      items: statisticsItems,
    },
  ];

  const collapsedGroups: ProjectSidebarNavItem[][] = [
    [overviewItem],
    sprintItems,
    backlogItems,
    statisticsItems,
  ];

  const isItemActive = (item: ProjectSidebarNavItem) =>
    activePath === item.path ||
    (Boolean(item.matchPrefix) && activePath.startsWith(`${item.path}/`));

  return (
    <Sidebar collapsible="icon">
      {isCollapsed ? (
        <>
          <SidebarHeader className="border-b border-border px-0 py-3">
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={onBackToProjects}
                title={t("projectNav.backToProjects")}
                aria-label={t("projectNav.backToProjects")}
                className="flex size-8 items-center justify-center rounded-lg border border-border bg-white/[0.04] text-foreground transition-colors hover:bg-white/[0.08]"
              >
                <LayersIcon className="size-4" />
              </button>

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={onNewTask}
                aria-label={t("common.new")}
                title={`${t("common.new")} (C)`}
                className="size-8 rounded-lg border border-border bg-white/[0.06] text-foreground hover:bg-white/[0.1]"
              >
                <PlusIcon className="size-4" />
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("projectNav.notifications")}
                title={t("projectNav.notifications")}
                className="relative size-8 text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
              >
                <BellIcon className="size-4" />
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-indigo-400"
                />
              </Button>
            </div>
          </SidebarHeader>

          <SidebarContent className="overflow-x-hidden px-0 py-3 group-data-[collapsible=icon]:overflow-y-auto">
            <div className="flex flex-col items-center gap-2.5">
              {collapsedGroups.map((group, groupIndex) => (
                <div
                  key={group[0]?.path ?? groupIndex}
                  className="flex w-full flex-col items-center gap-2.5"
                >
                  {groupIndex > 0 && (
                    <div
                      aria-hidden="true"
                      className="h-px w-6 bg-border/70"
                    />
                  )}
                  <SidebarMenu className="items-center gap-1">
                    {group.map((item) => {
                      const Icon = item.icon;
                      const isActive = isItemActive(item);

                      return (
                        <SidebarMenuItem key={item.path}>
                          <SidebarMenuButton
                            tooltip={item.title}
                            isActive={isActive}
                            onClick={() => onSelectItem(item.path)}
                            className="relative justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground data-active:bg-white/[0.08] data-active:text-foreground"
                          >
                            <Icon
                              className={cn(
                                "size-4",
                                isActive
                                  ? "text-info"
                                  : "text-muted-foreground",
                              )}
                            />
                            {item.hasDot && (
                              <span
                                aria-hidden="true"
                                className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-sky-400"
                              />
                            )}
                            <span className="sr-only">{item.title}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </div>
              ))}
            </div>
          </SidebarContent>
        </>
      ) : (
        <>
          <SidebarHeader className="border-b border-white/[0.06] px-3 py-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onBackToProjects}
                title={t("projectNav.backToProjects")}
                className="flex items-center gap-2.5 rounded-lg px-1 py-0.5 text-left transition-colors hover:bg-white/[0.04]"
              >
                <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/15 text-info">
                  <LayersIcon className="size-4" />
                </div>
                <span className="truncate text-sm font-semibold text-foreground">
                  {t("common.appName")}
                </span>
              </button>

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("projectNav.notifications")}
                className="relative text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
              >
                <BellIcon className="size-4" />
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-sky-400"
                />
              </Button>
            </div>
          </SidebarHeader>

          <SidebarContent className="px-2 py-3">
            <div className="px-1 pb-2.5">
              <button
                type="button"
                onClick={onNewTask}
                className="flex w-full items-center justify-between rounded-lg border border-border bg-white/[0.03] px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-white/[0.06]"
              >
                <span className="flex items-center gap-2">
                  <PlusIcon className="size-4 shrink-0 text-foreground-secondary" />
                  <span>{t("common.new")}</span>
                </span>
                <kbd className="rounded border border-border bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] leading-none text-muted-foreground">
                  C
                </kbd>
              </button>
            </div>

            <div className="px-1 pb-2">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip={overviewItem.title}
                    isActive={isItemActive(overviewItem)}
                    onClick={() => onSelectItem(overviewItem.path)}
                    className="rounded-lg text-[13px] font-medium text-foreground-subtle transition-colors hover:bg-white/[0.04] hover:text-foreground data-active:border data-active:border-border data-active:bg-white/[0.07] data-active:text-foreground"
                  >
                    <LayoutGridIcon
                      className={cn(
                        "size-4",
                        isItemActive(overviewItem)
                          ? "text-info"
                          : "text-muted-foreground",
                      )}
                    />
                    <span>{overviewItem.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </div>

            <SidebarGroup className="px-1 py-0">
              <SidebarGroupLabel className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                {t("projectNav.workspace")}
              </SidebarGroupLabel>

              <SidebarGroupContent className="flex flex-col">
                {workspaceSections.map((section, sectionIndex) => (
                  <div
                    key={section.id}
                    className={cn(
                      "flex flex-col gap-1",
                      sectionIndex > 0 &&
                        "mt-2.5 border-t border-border/60 pt-2.5",
                    )}
                  >
                    <div className="px-2 py-1 text-[13px] font-semibold text-foreground">
                      {section.title}
                    </div>

                    <SidebarMenu className="gap-0.5 pl-2">
                      {section.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = isItemActive(item);

                        return (
                          <SidebarMenuItem key={item.path}>
                            <SidebarMenuButton
                              tooltip={item.title}
                              isActive={isActive}
                              onClick={() => onSelectItem(item.path)}
                              className="h-8 rounded-lg px-2.5 text-[13px] font-normal text-foreground-subtle transition-colors hover:bg-white/[0.04] hover:text-foreground data-active:bg-white/[0.07] data-active:font-medium data-active:text-foreground"
                            >
                              <Icon
                                className={cn(
                                  "size-4",
                                  isActive
                                    ? "text-info"
                                    : "text-muted-foreground",
                                )}
                              />
                              <span className="truncate">{item.title}</span>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </div>
                ))}
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </>
      )}

      <ScrumSidebarUserFooter />

      <SidebarRail />
    </Sidebar>
  );
};
