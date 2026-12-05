import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  BookmarkPlusIcon,
  CalendarIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FlagIcon,
  LayersIcon,
  ListChecksIcon,
  PlusIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ApiErrorState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useAuth } from "@/shared/hooks/useAuth";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { ApiError } from "@/shared/types/error";
import { CreateEpicDialog } from "../components/epic/CreateEpicDialog";
import { CreatePbiDialog } from "../components/pbi/CreatePbiDialog";
import { AddPbisToSprintDialog } from "../components/sprint/AddPbisToSprintDialog";
import {
  formatSprintDateRange,
  getSprintDayProgress,
  normalizeSprintStatus,
} from "../components/sprint/SprintMetadata";
import {
  SprintKanbanBoard,
  type MoveSprintTaskPayload,
} from "../components/sprint/board/SprintKanbanBoard";
import { SprintTaskQuickPreviewSheet } from "../components/sprint/board/SprintTaskQuickPreviewSheet";
import { CreateTaskDialog } from "../components/task/CreateTaskDialog";
import {
  useProjectDetail,
  useProjectEpics,
  useProjectPbis,
  useProjectSprints,
  useProjectTasks,
  useUpdateTask,
} from "../hooks";
import { SPRINT_STATUS, type PbiResponse, type TaskResponse } from "../types";

const getSuggestedSprintPbiId = (
  sprintPbis: PbiResponse[],
  sprintTasks: TaskResponse[],
  currentUserId?: string,
): string | undefined => {
  if (sprintPbis.length === 0) return undefined;
  if (sprintPbis.length === 1) return sprintPbis[0].id;

  const sprintPbiIds = new Set(sprintPbis.map((pbi) => pbi.id));

  const pickMaxPbiId = (tasks: TaskResponse[]): string | undefined => {
    const counts = new Map<string, number>();
    let bestId: string | undefined;
    let bestCount = 0;

    for (const task of tasks) {
      const id = task.pbi.id;
      if (!sprintPbiIds.has(id)) continue;
      const next = (counts.get(id) ?? 0) + 1;
      counts.set(id, next);
      if (next > bestCount) {
        bestCount = next;
        bestId = id;
      }
    }

    return bestId;
  };

  if (currentUserId) {
    const myMaxPbiId = pickMaxPbiId(
      sprintTasks.filter((task) => task.assignee?.id === currentUserId),
    );
    if (myMaxPbiId) return myMaxPbiId;
  }

  return pickMaxPbiId(sprintTasks) ?? sprintPbis[0].id;
};

export const ActiveSprintPage = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const { id } = useParams<{ id: string }>();
  const projectId = id ?? "";
  const { user: currentUser } = useAuth();

  const { getParam, setParams } = useUrlFilters();

  const rawAssigneeParam = getParam("assignee");
  const assigneeId =
    rawAssigneeParam === undefined
      ? currentUser?.id
      : rawAssigneeParam === "all"
        ? undefined
        : rawAssigneeParam;
  const pbiId = getParam("pbiId");
  const epicId = getParam("epicId");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isCreatePbiOpen, setIsCreatePbiOpen] = useState(false);
  const [isCreateEpicOpen, setIsCreateEpicOpen] = useState(false);
  const [isAddPbisOpen, setIsAddPbisOpen] = useState(false);
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(true);

  const { data: project, isLoading: isProjectLoading } = useProjectDetail(id);
  const { data: sprintsData, isLoading: isSprintsLoading } =
    useProjectSprints(id);
  const { data: backlog } = useProjectPbis(id);
  const { data: epicsData } = useProjectEpics(id);

  const activeSprint =
    (sprintsData?.items ?? []).find(
      (sprint) => normalizeSprintStatus(sprint.status) === SPRINT_STATUS.ACTIVE,
    ) ?? null;

  const activeSprintId = activeSprint?.id ?? project?.activeSprint?.id;
  const activeSprintName =
    activeSprint?.name ?? project?.activeSprint?.name ?? "";
  const activeStartDate =
    activeSprint?.startDate ?? project?.activeSprint?.start ?? null;
  const activeEndDate =
    activeSprint?.endDate ?? project?.activeSprint?.end ?? null;

  const updateTaskMutation = useUpdateTask(id);

  const {
    data: tasksData,
    isLoading: isTasksLoading,
    isError,
    error,
    refetch,
  } = useProjectTasks(id, {
    sprintId: activeSprintId,
    assigneeId,
    pbiId,
    sort: "position",
  });

  const handleMoveTask = async ({
    taskId,
    status,
    moveBelowTaskId,
  }: MoveSprintTaskPayload) => {
    try {
      await updateTaskMutation.mutateAsync({
        taskId,
        data: { status, moveBelowTaskId },
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.detail.updateError");
      toast.add({
        title: t("task.detail.updateErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  const pbis = backlog?.pbis ?? [];
  const epics = epicsData?.items ?? [];
  const members = project?.members ?? [];

  const epicNameByPbiId = new Map<string, string>();
  const epicIdByPbiId = new Map<string, string>();
  for (const pbi of pbis) {
    if (pbi.epic?.name) {
      epicNameByPbiId.set(pbi.id, pbi.epic.name);
    }
    const resolvedEpicId = pbi.epic?.id ?? pbi.epicId;
    if (resolvedEpicId) {
      epicIdByPbiId.set(pbi.id, resolvedEpicId);
    }
  }

  const sprintPbis = pbis.filter(
    (pbi) => (pbi.sprint?.id ?? pbi.sprintId) === activeSprintId,
  );
  const pbiFilterOptions = sprintPbis;

  const allSprintTasks = (tasksData?.items ?? []).filter(
    (task) => !activeSprintId || task.sprint?.id === activeSprintId,
  );
  const suggestedPbiId = getSuggestedSprintPbiId(
    sprintPbis,
    allSprintTasks,
    currentUser?.id,
  );
  const filteredTasks = epicId
    ? allSprintTasks.filter(
        (task) => epicIdByPbiId.get(task.pbi.id) === epicId,
      )
    : allSprintTasks;

  const selectedAssignee = members.find((m) => m.userId === assigneeId);
  const selectedPbi = pbiFilterOptions.find((item) => item.id === pbiId);
  const selectedEpic = epics.find((item) => item.id === epicId);
  const hasFilters = Boolean(assigneeId || pbiId || epicId);

  const dateRange = formatSprintDateRange(
    activeStartDate,
    activeEndDate,
    locale,
  );
  const dayProgress = getSprintDayProgress(activeStartDate, activeEndDate);

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const isBootstrapping = isProjectLoading || isSprintsLoading;

  if (isBootstrapping) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <Skeleton className="h-16 rounded-xl bg-white/[0.06]" />
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-80 rounded-xl bg-white/[0.06]" />
          ))}
        </div>
      </div>
    );
  }

  if (!activeSprintId) {
    return (
      <div className="mx-auto max-w-6xl">
        <Card className="rounded-xl border border-dashed border-border bg-surface py-0 shadow-none ring-0">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-white/[0.04]">
              <CalendarIcon className="size-5 text-info" />
            </div>
            <div className="space-y-1">
              <h1 className="text-sm font-semibold text-foreground">
                {t("sprint.board.noActiveTitle")}
              </h1>
              <p className="text-xs text-muted-foreground">
                {t("sprint.board.noActiveDescription")}
              </p>
            </div>
            <Link
              to={`/projects/${projectId}/sprints`}
              className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-border bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
            >
              {t("sprint.board.goToAllSprints")}
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const newActionMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-7 gap-1.5 rounded-md border-border bg-surface px-2.5 text-xs font-medium text-foreground-secondary hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground"
          />
        }
      >
        <PlusIcon className="size-3.5" />
        <span>{t("common.new")}</span>
        <ChevronDownIcon className="size-3 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-60 rounded-xl border border-border bg-popover p-1.5 shadow-xl"
      >
        <DropdownMenuItem
          onClick={() => setIsCreateTaskOpen(true)}
          className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
        >
          <CheckSquareIcon className="mt-0.5 size-4 shrink-0 text-info" />
          <div className="min-w-0">
            <div className="font-medium text-foreground">
              {t("sprint.board.newTask")}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {t("sprint.board.newTaskSubtitle")}
            </div>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setIsCreatePbiOpen(true)}
          className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
        >
          <BookmarkPlusIcon className="mt-0.5 size-4 shrink-0 text-emerald-400" />
          <div className="min-w-0">
            <div className="font-medium text-foreground">
              {t("sprint.board.newPbi")}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {t("sprint.board.newPbiSubtitle")}
            </div>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setIsCreateEpicOpen(true)}
          className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
        >
          <LayersIcon className="mt-0.5 size-4 shrink-0 text-violet-400" />
          <div className="min-w-0">
            <div className="font-medium text-foreground">
              {t("sprint.board.newEpic")}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {t("sprint.board.newEpicSubtitle")}
            </div>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setIsAddPbisOpen(true)}
          className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
        >
          <ListChecksIcon className="mt-0.5 size-4 shrink-0 text-sky-400" />
          <div className="min-w-0">
            <div className="font-medium text-foreground">
              {t("sprint.board.addPbis")}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {t("sprint.board.addPbisSubtitle")}
            </div>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-3">
      {!isHeaderCollapsed && (
        <div className="flex items-center justify-between gap-3 border-b border-border pb-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h1 className="shrink-0 text-base font-semibold tracking-tight text-foreground">
              {activeSprintName}
            </h1>
            {dateRange && (
              <span className="shrink-0 rounded border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                {dateRange}
              </span>
            )}
            {dayProgress && (
              <span className="shrink-0 text-[11px] font-medium text-foreground-secondary">
                {t("sprint.board.dayProgress", {
                  current: dayProgress.current,
                  total: dayProgress.total,
                })}
              </span>
            )}
            {activeSprint?.goal && (
              <p
                title={activeSprint.goal}
                className="hidden min-w-0 items-center gap-1 text-[11px] italic text-muted-foreground lg:inline-flex"
              >
                <FlagIcon className="size-3 shrink-0 text-info" />
                <span className="truncate">
                  &ldquo;{activeSprint.goal}&rdquo;
                </span>
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {newActionMenu}
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    onClick={() => setIsHeaderCollapsed(true)}
                    aria-label={t("sprint.board.collapseHeader")}
                    className="inline-flex size-7 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                  />
                }
              >
                <ChevronUpIcon className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent>{t("sprint.board.collapseHeader")}</TooltipContent>
            </Tooltip>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                  selectedAssignee
                    ? "border-accent/40 bg-accent/10 text-foreground hover:bg-accent/15"
                    : "border-border bg-surface text-foreground-secondary hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground",
                )}
              />
            }
          >
            <UserIcon
              className={cn(
                "size-3.5 shrink-0",
                selectedAssignee ? "text-info" : "text-muted-foreground",
              )}
            />
            <span>
              {selectedAssignee
                ? selectedAssignee.name
                : t("sprint.board.filterAssignee")}
            </span>
            <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="max-h-60 w-48 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
          >
            <DropdownMenuItem
              onClick={() => setParams({ assignee: "all" })}
              className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
            >
              {t("sprint.board.allAssignees")}
            </DropdownMenuItem>
            {members.map((member) => (
              <DropdownMenuItem
                key={member.userId}
                onClick={() => setParams({ assignee: member.userId })}
                className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
              >
                {member.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className={cn(
                  "inline-flex h-7 max-w-56 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                  selectedPbi
                    ? "border-accent/40 bg-accent/10 text-foreground hover:bg-accent/15"
                    : "border-border bg-surface text-foreground-secondary hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground",
                )}
              />
            }
          >
            <ListChecksIcon
              className={cn(
                "size-3.5 shrink-0",
                selectedPbi ? "text-info" : "text-muted-foreground",
              )}
            />
            <span className="truncate">
              {selectedPbi
                ? `${selectedPbi.code} · ${selectedPbi.title}`
                : t("sprint.board.filterPbis")}
            </span>
            <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="max-h-60 w-64 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
          >
            <DropdownMenuItem
              onClick={() => setParams({ pbiId: undefined })}
              className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
            >
              {t("sprint.board.allPbis")}
            </DropdownMenuItem>
            {pbiFilterOptions.length === 0 ? (
              <div className="space-y-2 px-2.5 py-2">
                <p className="text-[11px] text-muted-foreground">
                  {t("sprint.board.noSprintPbis")}
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddPbisOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
                >
                  <PlusIcon className="size-3" />
                  <span>{t("sprint.board.addPbis")}</span>
                </button>
              </div>
            ) : (
              pbiFilterOptions.map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  onClick={() => setParams({ pbiId: item.id })}
                  className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
                >
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {item.code}
                  </span>
                  <span className="truncate">{item.title}</span>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className={cn(
                  "inline-flex h-7 max-w-52 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                  selectedEpic
                    ? "border-accent/40 bg-accent/10 text-foreground hover:bg-accent/15"
                    : "border-border bg-surface text-foreground-secondary hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground",
                )}
              />
            }
          >
            <LayersIcon
              className={cn(
                "size-3.5 shrink-0",
                selectedEpic ? "text-info" : "text-muted-foreground",
              )}
            />
            <span className="truncate">
              {selectedEpic ? selectedEpic.name : t("pbi.list.filterEpic")}
            </span>
            <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="max-h-60 w-52 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
          >
            <DropdownMenuItem
              onClick={() => setParams({ epicId: undefined })}
              className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
            >
              {t("pbi.list.allEpics")}
            </DropdownMenuItem>
            {epics.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onClick={() => setParams({ epicId: item.id })}
                className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
              >
                <span className="truncate">{item.name}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              setParams({
                assignee: "all",
                pbiId: undefined,
                epicId: undefined,
              });
            }}
            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-3" />
            {t("pbi.list.clearFilters")}
          </Button>
        )}

        {isHeaderCollapsed && (
          <div className="ml-auto flex items-center gap-1.5">
            {newActionMenu}
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    onClick={() => setIsHeaderCollapsed(false)}
                    aria-label={t("sprint.board.expandHeader")}
                    className="inline-flex size-7 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                  />
                }
              >
                <ChevronDownIcon className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent>{t("sprint.board.expandHeader")}</TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>

      {isTasksLoading && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-72 rounded-xl bg-surface-elevated/60" />
          ))}
        </div>
      )}

      {isError && (
        <ApiErrorState
          title={t("task.list.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      )}

      {!isTasksLoading && !isError && (
        <SprintKanbanBoard
          projectId={projectId}
          tasks={filteredTasks}
          epicNameByPbiId={epicNameByPbiId}
          selectedTaskId={selectedTaskId}
          onSelectTask={setSelectedTaskId}
          onMoveTask={handleMoveTask}
        />
      )}

      <SprintTaskQuickPreviewSheet
        open={Boolean(selectedTaskId)}
        onOpenChange={(open) => {
          if (!open) setSelectedTaskId(null);
        }}
        projectId={projectId}
        taskId={selectedTaskId}
        members={members}
        pbis={pbis}
      />

      {project && (
        <>
          <CreateTaskDialog
            open={isCreateTaskOpen}
            onOpenChange={setIsCreateTaskOpen}
            project={project}
            defaultPbiId={suggestedPbiId}
            sprintId={activeSprintId}
            onAddPbisToSprint={() => setIsAddPbisOpen(true)}
          />
          <CreatePbiDialog
            open={isCreatePbiOpen}
            onOpenChange={setIsCreatePbiOpen}
            project={project}
            defaultSprintId={activeSprintId}
          />
          <CreateEpicDialog
            open={isCreateEpicOpen}
            onOpenChange={setIsCreateEpicOpen}
            project={project}
          />
          <AddPbisToSprintDialog
            open={isAddPbisOpen}
            onOpenChange={setIsAddPbisOpen}
            projectId={projectId}
            sprintId={activeSprintId}
            sprintName={activeSprintName}
            startDate={activeStartDate}
            endDate={activeEndDate}
          />
        </>
      )}
    </div>
  );
};
