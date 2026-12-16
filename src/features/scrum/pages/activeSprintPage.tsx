import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  BookmarkPlusIcon,
  CalendarIcon,
  CheckCircle2Icon,
  CheckSquareIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FlagIcon,
  InfoIcon,
  LayersIcon,
  ListChecksIcon,
  Loader2Icon,
  LockIcon,
  MessageSquareQuoteIcon,
  PlusIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { ApiErrorState, ConfirmDialog } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import type { ProjectOutletContext } from "@/shared/types/projectContext";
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
import {
  SprintPbiKanbanBoard,
  type MoveSprintPbiPayload,
} from "../components/sprint/board/SprintPbiKanbanBoard";
import { SprintPbiQuickPreviewSheet } from "../components/sprint/board/SprintPbiQuickPreviewSheet";
import { SprintTaskQuickPreviewSheet } from "../components/sprint/board/SprintTaskQuickPreviewSheet";
import { CreateTaskDialog } from "../components/task/CreateTaskDialog";
import {
  useProjectDetail,
  useProjectEpics,
  useProjectPbis,
  useProjectSprints,
  useProjectTasks,
  useSprintDetail,
  useUpdatePbi,
  useUpdateSprintStatus,
  useUpdateTask,
} from "../hooks";
import {
  SPRINT_STATUS,
  SPRINT_STATUS_ACTION,
  TASK_STATUS,
  type PbiResponse,
  type TaskResponse,
} from "../types";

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
  const { id, sprintId: routeSprintId } = useParams<{
    id: string;
    sprintId?: string;
  }>();
  const projectId = id ?? "";
  const { user: currentUser } = useAuth();
  const outletContext = useOutletContext<Partial<ProjectOutletContext> | null>();
  const isRetroAllSubmitted = Boolean(
    outletContext?.activeSprintRetroAllSubmitted,
  );

  const { getParam, setParams } = useUrlFilters();

  const boardMode = getParam("mode") === "pbis" ? "pbis" : "tasks";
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
  const [selectedPbiId, setSelectedPbiId] = useState<string | null>(null);
  const [createTaskDefaultPbiId, setCreateTaskDefaultPbiId] = useState<
    string | undefined
  >(undefined);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isCreatePbiOpen, setIsCreatePbiOpen] = useState(false);
  const [isCreateEpicOpen, setIsCreateEpicOpen] = useState(false);
  const [isAddPbisOpen, setIsAddPbisOpen] = useState(false);
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(!routeSprintId);
  const [isCompleteConfirmOpen, setIsCompleteConfirmOpen] = useState(false);

  const { data: project, isLoading: isProjectLoading } = useProjectDetail(id);
  const { data: sprintsData, isLoading: isSprintsLoading } =
    useProjectSprints(id);
  const { data: sprintDetail, isLoading: isSprintDetailLoading } =
    useSprintDetail(routeSprintId ? id : undefined, routeSprintId);
  const {
    data: backlog,
    isLoading: isBacklogLoading,
    isError: isBacklogError,
    error: backlogError,
    refetch: refetchBacklog,
  } = useProjectPbis(id);
  const { data: epicsData } = useProjectEpics(id);

  const activeSprint =
    (sprintsData?.items ?? []).find(
      (sprint) => normalizeSprintStatus(sprint.status) === SPRINT_STATUS.ACTIVE,
    ) ?? null;

  const resolvedSprint = routeSprintId
    ? (sprintDetail?.sprint ?? null)
    : activeSprint;
  const activeSprintId =
    resolvedSprint?.id ??
    (routeSprintId ? routeSprintId : project?.activeSprint?.id);
  const activeSprintName =
    resolvedSprint?.name ??
    (routeSprintId ? "" : project?.activeSprint?.name ?? "");
  const activeStartDate =
    resolvedSprint?.startDate ??
    (routeSprintId ? null : project?.activeSprint?.start ?? null);
  const activeEndDate =
    resolvedSprint?.endDate ??
    (routeSprintId ? null : project?.activeSprint?.end ?? null);
  const isReadOnly = Boolean(
    resolvedSprint &&
      normalizeSprintStatus(resolvedSprint.status) === SPRINT_STATUS.COMPLETED,
  );

  const updateTaskMutation = useUpdateTask(id);
  const updatePbiMutation = useUpdatePbi(id);
  const updateSprintStatusMutation = useUpdateSprintStatus(projectId);

  const {
    data: tasksData,
    isLoading: isTasksLoading,
    isError,
    error,
    refetch,
  } = useProjectTasks(id, {
    sprintId: activeSprintId,
    assigneeId: boardMode === "tasks" ? assigneeId : undefined,
    pbiId: boardMode === "tasks" ? pbiId : undefined,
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

  const handleCompleteSprint = async () => {
    if (!activeSprintId || !isRetroAllSubmitted) return;
    try {
      await updateSprintStatusMutation.mutateAsync({
        sprintId: activeSprintId,
        data: { action: SPRINT_STATUS_ACTION.COMPLETE },
      });
      toast.add({
        title: t("sprint.statusToast.completedTitle"),
        description: t("sprint.statusToast.completedDescription", {
          name: activeSprintName,
        }),
        type: "success",
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("sprint.statusToast.errorDescription");
      toast.add({
        title: t("sprint.statusToast.errorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleMovePbi = async ({ pbiId: movedPbiId, status }: MoveSprintPbiPayload) => {
    try {
      await updatePbiMutation.mutateAsync({
        pbiId: movedPbiId,
        data: { status, moveToTop: true },
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("pbi.detail.updateError");
      toast.add({
        title: t("pbi.detail.updateErrorTitle"),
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
  const filteredSprintPbis = epicId
    ? sprintPbis.filter(
        (pbi) => (pbi.epic?.id ?? pbi.epicId) === epicId,
      )
    : sprintPbis;

  const allSprintTasks = (tasksData?.items ?? []).filter(
    (task) => !activeSprintId || task.sprint?.id === activeSprintId,
  );
  const taskStatsByPbiId = new Map<string, { total: number; done: number }>();
  for (const task of allSprintTasks) {
    const existing = taskStatsByPbiId.get(task.pbi.id) ?? { total: 0, done: 0 };
    existing.total += 1;
    if (task.status === TASK_STATUS.DONE) {
      existing.done += 1;
    }
    taskStatsByPbiId.set(task.pbi.id, existing);
  }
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
  const hasFilters =
    boardMode === "tasks"
      ? Boolean(assigneeId || pbiId || epicId)
      : Boolean(epicId);

  const dateRange = formatSprintDateRange(
    activeStartDate,
    activeEndDate,
    locale,
  );
  const dayProgress = getSprintDayProgress(activeStartDate, activeEndDate);

  const activeError = boardMode === "pbis" ? backlogError : error;
  const errorCode =
    activeError instanceof ApiError
      ? activeError.code
      : activeError instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const isBootstrapping =
    isProjectLoading ||
    isSprintsLoading ||
    (Boolean(routeSprintId) && isSprintDetailLoading);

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

  const completeSprintControl = isRetroAllSubmitted ? (
    <Button
      type="button"
      variant="outline"
      disabled={updateSprintStatusMutation.isPending}
      onClick={() => setIsCompleteConfirmOpen(true)}
      className="h-7 gap-1.5 rounded-md border-border bg-surface px-2.5 text-xs font-medium text-foreground-secondary hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground disabled:opacity-40"
    >
      {updateSprintStatusMutation.isPending ? (
        <Loader2Icon className="size-3.5 animate-spin" />
      ) : (
        <CheckCircle2Icon className="size-3.5 text-emerald-400" />
      )}
      <span>{t("sprint.actions.completeSprint")}</span>
    </Button>
  ) : (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-disabled="true"
            className="inline-flex h-7 cursor-not-allowed items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-accent/40 hover:text-foreground"
          />
        }
      >
        <LockIcon className="size-3.5 text-amber-400" />
        <span>{t("sprint.actions.completeSprint")}</span>
      </TooltipTrigger>
      <TooltipContent
        side="top"
        align="end"
        className="max-w-72 items-start gap-2 py-2"
      >
        <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
        <span>{t("sprint.board.completeSprintLockedTooltip")}</span>
      </TooltipContent>
    </Tooltip>
  );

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
        <DropdownMenuSeparator className="my-1" />
        <DropdownMenuItem
          onClick={() => outletContext?.onOpenActiveSprintRetroFeedback?.()}
          className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-xs text-foreground-secondary focus:bg-foreground/[0.06] focus:text-foreground"
        >
          <MessageSquareQuoteIcon className="mt-0.5 size-4 shrink-0 text-amber-400" />
          <div className="min-w-0">
            <div className="font-medium text-foreground">
              {t("sprint.board.retroFeedback")}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {t("sprint.board.retroFeedbackSubtitle")}
            </div>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const readOnlyBadge = isReadOnly ? (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 text-xs font-medium text-amber-400">
      <LockIcon className="size-3.5" />
      <span>{t("sprint.board.completedReadOnlyBadge")}</span>
    </span>
  ) : null;

  return (
    <div className="mx-auto max-w-6xl space-y-3">
      {!isHeaderCollapsed && (
        <div className="flex items-center justify-between gap-3 border-b border-border pb-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h1 className="shrink-0 text-base font-semibold tracking-tight text-foreground">
              {activeSprintName}
            </h1>
            {readOnlyBadge}
            {dateRange && (
              <span className="shrink-0 rounded border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                {dateRange}
              </span>
            )}
            {!isReadOnly && dayProgress && (
              <span className="shrink-0 text-[11px] font-medium text-foreground-secondary">
                {t("sprint.board.dayProgress", {
                  current: dayProgress.current,
                  total: dayProgress.total,
                })}
              </span>
            )}
            {resolvedSprint?.goal && (
              <p
                title={resolvedSprint.goal}
                className="hidden min-w-0 items-center gap-1 text-[11px] italic text-muted-foreground lg:inline-flex"
              >
                <FlagIcon className="size-3 shrink-0 text-info" />
                <span className="truncate">
                  &ldquo;{resolvedSprint.goal}&rdquo;
                </span>
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isReadOnly ? (
              <>
                <Link
                  to={`/projects/${projectId}/sprints/${activeSprintId}/retrospective`}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground-secondary transition-colors hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground"
                >
                  <MessageSquareQuoteIcon className="size-3.5 text-info" />
                  <span>{t("sprint.actions.retrospective")}</span>
                </Link>
                <Link
                  to={`/projects/${projectId}/sprints`}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground-secondary transition-colors hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground"
                >
                  <span>{t("sprint.board.backToSprints")}</span>
                </Link>
              </>
            ) : (
              <>
                {completeSprintControl}
                {newActionMenu}
              </>
            )}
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
        <div
          role="group"
          aria-label={t("sprint.board.boardModeLabel")}
          className="inline-flex h-7 items-center rounded-md border border-border bg-surface p-0.5"
        >
          <button
            type="button"
            onClick={() => {
              if (boardMode !== "tasks") {
                setSelectedPbiId(null);
                setParams({ mode: "tasks" });
              }
            }}
            className={cn(
              "inline-flex h-full items-center gap-1.5 rounded-[5px] px-2 text-xs font-medium transition-colors",
              boardMode === "tasks"
                ? "bg-surface-elevated text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <CheckSquareIcon
              className={cn(
                "size-3.5 shrink-0",
                boardMode === "tasks" ? "text-info" : "text-muted-foreground",
              )}
            />
            <span>{t("sprint.board.modeTasks")}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (boardMode !== "pbis") {
                setSelectedTaskId(null);
                setParams({ mode: "pbis" });
              }
            }}
            className={cn(
              "inline-flex h-full items-center gap-1.5 rounded-[5px] px-2 text-xs font-medium transition-colors",
              boardMode === "pbis"
                ? "bg-surface-elevated text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <ListChecksIcon
              className={cn(
                "size-3.5 shrink-0",
                boardMode === "pbis" ? "text-info" : "text-muted-foreground",
              )}
            />
            <span>{t("sprint.board.modePbis")}</span>
          </button>
        </div>

        {boardMode === "tasks" && (
          <>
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
          </>
        )}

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
              setParams(
                boardMode === "tasks"
                  ? {
                      assignee: "all",
                      pbiId: undefined,
                      epicId: undefined,
                    }
                  : {
                      epicId: undefined,
                    },
              );
            }}
            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-3" />
            {t("pbi.list.clearFilters")}
          </Button>
        )}

        {isHeaderCollapsed && (
          <div className="ml-auto flex items-center gap-1.5">
            {isReadOnly ? (
              <>
                {readOnlyBadge}
                <Link
                  to={`/projects/${projectId}/sprints/${activeSprintId}/retrospective`}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground-secondary transition-colors hover:border-foreground/20 hover:bg-surface-elevated hover:text-foreground"
                >
                  <MessageSquareQuoteIcon className="size-3.5 text-info" />
                  <span>{t("sprint.actions.retrospective")}</span>
                </Link>
              </>
            ) : (
              <>
                {completeSprintControl}
                {newActionMenu}
              </>
            )}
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

      {(boardMode === "tasks" ? isTasksLoading : isBacklogLoading) && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-72 rounded-xl bg-surface-elevated/60" />
          ))}
        </div>
      )}

      {boardMode === "tasks" && !isTasksLoading && isError && (
        <ApiErrorState
          title={t("task.list.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      )}

      {boardMode === "pbis" && !isBacklogLoading && isBacklogError && (
        <ApiErrorState
          title={t("pbi.list.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetchBacklog()}
        />
      )}

      {boardMode === "tasks" && !isTasksLoading && !isError && (
        <SprintKanbanBoard
          projectId={projectId}
          tasks={filteredTasks}
          epicNameByPbiId={epicNameByPbiId}
          selectedTaskId={selectedTaskId}
          readOnly={isReadOnly}
          onSelectTask={setSelectedTaskId}
          onMoveTask={handleMoveTask}
        />
      )}

      {boardMode === "pbis" && !isBacklogLoading && !isBacklogError && (
        <SprintPbiKanbanBoard
          projectId={projectId}
          pbis={filteredSprintPbis}
          taskStatsByPbiId={taskStatsByPbiId}
          selectedPbiId={selectedPbiId}
          readOnly={isReadOnly}
          onSelectPbi={setSelectedPbiId}
          onMovePbi={handleMovePbi}
        />
      )}

      <SprintTaskQuickPreviewSheet
        open={Boolean(selectedTaskId)}
        onOpenChange={(open) => {
          if (!open) setSelectedTaskId(null);
        }}
        projectId={projectId}
        taskId={selectedTaskId}
        isLocked={isReadOnly}
        members={members}
        pbis={pbis}
      />

      <SprintPbiQuickPreviewSheet
        open={Boolean(selectedPbiId)}
        onOpenChange={(open) => {
          if (!open) setSelectedPbiId(null);
        }}
        projectId={projectId}
        pbiId={selectedPbiId}
        isLocked={isReadOnly}
        epics={epics}
        onAddTask={
          isReadOnly
            ? undefined
            : (targetPbiId) => {
                setCreateTaskDefaultPbiId(targetPbiId);
                setIsCreateTaskOpen(true);
              }
        }
        onSelectTask={(taskId) => {
          setSelectedPbiId(null);
          setSelectedTaskId(taskId);
        }}
      />

      {project && !isReadOnly && (
        <>
          <CreateTaskDialog
            open={isCreateTaskOpen}
            onOpenChange={(open) => {
              setIsCreateTaskOpen(open);
              if (!open) {
                setCreateTaskDefaultPbiId(undefined);
              }
            }}
            project={project}
            defaultPbiId={createTaskDefaultPbiId ?? suggestedPbiId}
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

      <ConfirmDialog
        open={isCompleteConfirmOpen}
        onOpenChange={setIsCompleteConfirmOpen}
        title={t("sprint.actions.completeConfirmTitle", {
          name: activeSprintName,
        })}
        description={t("sprint.actions.completeConfirmDescription")}
        confirmLabel={t("sprint.actions.completeSprint")}
        isLoading={updateSprintStatusMutation.isPending}
        onConfirm={async () => {
          await handleCompleteSprint();
          setIsCompleteConfirmOpen(false);
        }}
      />
    </div>
  );
};
