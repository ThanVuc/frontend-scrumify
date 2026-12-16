import { useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { HelpCircleIcon, NotebookPenIcon } from "lucide-react";
import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import type { ProjectOutletContext } from "@/shared/types/projectContext";
import { LanguageSwitcher } from "@/components/common";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  getProjectSectionTitleKey,
  ProjectSidebar,
} from "../components/project/ProjectSidebar";
import { CreateTaskDialog } from "../components/task/CreateTaskDialog";
import { TaskCodeBadge } from "../components/task/TaskMetadataBadges";
import {
  useEpicDetail,
  usePbiDetail,
  useProjectDetail,
  useTaskDetail,
} from "../hooks";

export const ProjectLayout = () => {
  const { t } = useTranslation();
  const { id, pbiId, taskId, epicId } = useParams<{
    id: string;
    pbiId?: string;
    taskId?: string;
    epicId?: string;
  }>();
  const location = useLocation();
  const navigate = useNavigate();
  const parentContext = useOutletContext<Partial<ProjectOutletContext> | null>();

  const projectId = id ?? "";
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const { data: project } = useProjectDetail(id);
  const { data: pbiDetail } = usePbiDetail(pbiId);
  const { data: taskDetail } = useTaskDetail(id, taskId);
  const { data: epicDetail } = useEpicDetail(epicId);

  const activeSection = t(
    getProjectSectionTitleKey(location.pathname, projectId),
  );

  const isDetailRoute = Boolean(pbiId || taskId || epicId);
  const sectionPath = pbiId
    ? `/projects/${projectId}/pbis`
    : taskId
      ? `/projects/${projectId}/tasks`
      : epicId
        ? `/projects/${projectId}/epics`
        : `/projects/${projectId}`;

  return (
    <SidebarProvider
      defaultOpen={false}
      style={{ "--sidebar-width": "15.5rem" } as CSSProperties}
    >
      <ProjectSidebar
        projectId={projectId}
        activePath={location.pathname}
        hasActiveSprint={Boolean(project?.activeSprint)}
        onSelectItem={(path) => navigate(path)}
        onBackToProjects={() => navigate("/projects")}
        onNewTask={() => setIsCreateTaskOpen(true)}
      />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mx-1 h-4 w-px" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to="/projects" />}>
                  {t("nav.projects")}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to={`/projects/${projectId}`} />}>
                  {project?.name ?? t("projectNav.projectFallback")}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isDetailRoute ? (
                  <BreadcrumbLink render={<Link to={sectionPath} />}>
                    {activeSection}
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{activeSection}</BreadcrumbPage>
                )}
              </BreadcrumbItem>

              {pbiId && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      {pbiDetail?.pbi.code ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs font-medium text-foreground">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-info"
                          />
                          {pbiDetail.pbi.code}
                        </span>
                      ) : (
                        "..."
                      )}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}

              {taskId && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      {taskDetail?.task.code ? (
                        <TaskCodeBadge
                          code={taskDetail.task.code}
                          isDebt={taskDetail.task.isDebt}
                        />
                      ) : (
                        "..."
                      )}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}

              {epicId && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      {epicDetail?.code ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs font-medium text-foreground">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-info"
                          />
                          {epicDetail.code}
                        </span>
                      ) : (
                        "..."
                      )}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-2">
            {parentContext?.onToggleScrumHelp && (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={parentContext.onToggleScrumHelp}
                      aria-label={t("projectNav.scrumHelp")}
                      aria-pressed={Boolean(parentContext.isScrumHelpOpen)}
                      className={cn(
                        "inline-flex size-8 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                        parentContext.isScrumHelpOpen
                          ? "border-accent/40 bg-accent/15 text-accent"
                          : "border-border bg-surface text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
                      )}
                    />
                  }
                >
                  <HelpCircleIcon className="size-4" />
                </TooltipTrigger>
                <TooltipContent>{t("projectNav.scrumHelp")}</TooltipContent>
              </Tooltip>
            )}
            {parentContext?.onToggleDailyNote && (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={parentContext.onToggleDailyNote}
                      aria-label={t("projectNav.dailyNote")}
                      aria-pressed={Boolean(parentContext.isDailyNoteOpen)}
                      className={cn(
                        "inline-flex size-8 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                        parentContext.isDailyNoteOpen
                          ? "border-accent/40 bg-accent/15 text-info"
                          : "border-border bg-surface text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
                      )}
                    />
                  }
                >
                  <NotebookPenIcon className="size-4" />
                </TooltipTrigger>
                <TooltipContent>{t("projectNav.dailyNote")}</TooltipContent>
              </Tooltip>
            )}
            <LanguageSwitcher />
          </div>
        </header>
        <main className="flex-1 p-6">
          <Outlet context={{ ...parentContext, project }} />
        </main>
      </SidebarInset>

      {project && (
        <CreateTaskDialog
          open={isCreateTaskOpen}
          onOpenChange={setIsCreateTaskOpen}
          project={project}
        />
      )}
    </SidebarProvider>
  );
};
