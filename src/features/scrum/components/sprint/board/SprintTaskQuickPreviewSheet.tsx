import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  ClockIcon,
  LayersIcon,
  ListChecksIcon,
  Loader2Icon,
  SignalHighIcon,
  TagIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  ApiErrorState,
  MarkdownContent,
  MarkdownEditor,
} from "@/components/common";
import { DatePicker } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { useTaskDetail, useUpdateTask } from "../../../hooks";
import type {
  MemberDetail,
  PbiResponse,
  TaskResponse,
  UpdateTaskRequest,
} from "../../../types";
import {
  PBI_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  TASK_WORK_TYPE_OPTIONS,
  TaskCodeBadge,
  TaskStatusIcon,
  normalizePbiPriority,
  normalizeTaskStatus,
  normalizeTaskWorkType,
} from "../../task/TaskMetadataBadges";
import { PbiLockedBadge } from "../../pbi/PbiMetadataBadges";
import { TaskWorklogSection } from "../../task/detail/TaskWorklogSection";

type QuickPreviewInlineHeaderProps = {
  task: TaskResponse;
  isUpdating: boolean;
  isLocked?: boolean;
  onUpdate: (patch: UpdateTaskRequest) => Promise<void>;
};

const QuickPreviewInlineHeader = ({
  task,
  isUpdating,
  isLocked = false,
  onUpdate,
}: QuickPreviewInlineHeaderProps) => {
  const { t } = useTranslation();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(task.title);
  const titleCancelledRef = useRef(false);

  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState(
    task.description ?? "",
  );
  const descriptionDraftRef = useRef(task.description ?? "");
  const descriptionCancelledRef = useRef(false);

  const startEditingTitle = () => {
    titleCancelledRef.current = false;
    setTitleDraft(task.title);
    setIsEditingTitle(true);
  };

  const commitTitle = () => {
    if (titleCancelledRef.current) {
      titleCancelledRef.current = false;
      setIsEditingTitle(false);
      return;
    }

    const trimmed = titleDraft.trim();
    setIsEditingTitle(false);

    if (!trimmed || trimmed === task.title) {
      return;
    }

    void onUpdate({ title: trimmed });
  };

  const startEditingDescription = () => {
    const initial = task.description ?? "";
    descriptionCancelledRef.current = false;
    descriptionDraftRef.current = initial;
    setDescriptionDraft(initial);
    setIsEditingDescription(true);
  };

  const commitDescription = () => {
    if (descriptionCancelledRef.current) {
      descriptionCancelledRef.current = false;
      setIsEditingDescription(false);
      return;
    }

    const current = task.description ?? "";
    const nextDescription = descriptionDraftRef.current;
    setIsEditingDescription(false);

    if (nextDescription === current) {
      return;
    }

    void onUpdate({ description: nextDescription });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        {isEditingTitle ? (
          <input
            type="text"
            autoFocus
            maxLength={256}
            value={titleDraft}
            onChange={(event) => setTitleDraft(event.target.value)}
            onBlur={commitTitle}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              } else if (event.key === "Escape") {
                event.preventDefault();
                titleCancelledRef.current = true;
                setIsEditingTitle(false);
              }
            }}
            aria-label={t("task.fields.title")}
            className="w-full rounded-md border border-border bg-surface-inset px-2 py-1 text-base font-semibold leading-snug text-foreground outline-none focus:border-foreground/25"
          />
        ) : isLocked ? (
          <h2 className="w-full py-1 text-left text-base font-semibold leading-snug text-foreground">
            {task.title}
          </h2>
        ) : (
          <button
            type="button"
            onClick={startEditingTitle}
            title={t("pbi.detail.clickToEdit")}
            className="-mx-2 w-full cursor-text rounded-md px-2 py-1 text-left text-base font-semibold leading-snug text-foreground transition-colors hover:bg-foreground/[0.04]"
          >
            {task.title}
          </button>
        )}

        {isUpdating && (
          <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
            <Loader2Icon className="size-3 animate-spin" />
            <span>{t("pbi.detail.saving")}</span>
          </span>
        )}
      </div>

      <div className="space-y-1">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t("task.fields.description")}
        </span>

        {isEditingDescription ? (
          <div className="space-y-1">
            <MarkdownEditor
              autoFocus
              value={descriptionDraft}
              onChange={(nextValue) => {
                descriptionDraftRef.current = nextValue;
                setDescriptionDraft(nextValue);
              }}
              onBlur={commitDescription}
              onSubmitShortcut={commitDescription}
              onCancel={() => {
                descriptionCancelledRef.current = true;
                setIsEditingDescription(false);
              }}
              placeholder={t("pbi.detail.descriptionPlaceholder")}
              ariaLabel={t("task.fields.description")}
              className="min-h-[56px] max-h-24 w-full overflow-y-auto rounded-lg border border-border bg-surface-inset px-2.5 py-2 text-xs leading-relaxed text-foreground-secondary focus-within:border-foreground/25"
              editorClassName="min-h-[40px]"
            />
            <p className="text-[11px] text-muted-foreground">
              {t("pbi.detail.descriptionEditHint")}
            </p>
          </div>
        ) : isLocked ? (
          <div className="block max-h-14 w-full overflow-y-auto py-1.5 text-left text-xs leading-relaxed">
            {task.description ? (
              <MarkdownContent
                content={task.description}
                className="text-xs text-foreground-secondary"
              />
            ) : (
              <span className="italic text-muted-foreground/70">
                {t("pbi.detail.descriptionPlaceholder")}
              </span>
            )}
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            onClick={startEditingDescription}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                startEditingDescription();
              }
            }}
            title={t("pbi.detail.clickToEdit")}
            className="-mx-2 block max-h-14 w-full cursor-text overflow-y-auto rounded-md px-2 py-1.5 text-left text-xs leading-relaxed transition-colors hover:bg-foreground/[0.04]"
          >
            {task.description ? (
              <MarkdownContent
                content={task.description}
                className="text-xs text-foreground-secondary"
              />
            ) : (
              <span className="italic text-muted-foreground/70">
                {t("pbi.detail.descriptionPlaceholder")}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

type SprintTaskQuickPreviewSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  taskId: string | null;
  isLocked?: boolean;
  members: MemberDetail[];
  pbis: PbiResponse[];
};

export const SprintTaskQuickPreviewSheet = ({
  open,
  onOpenChange,
  projectId,
  taskId,
  isLocked = false,
  members,
  pbis,
}: SprintTaskQuickPreviewSheetProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";

  const { data, isLoading, isError, error, refetch } = useTaskDetail(
    projectId,
    open && taskId ? taskId : undefined,
  );
  const updateTaskMutation = useUpdateTask(projectId);

  const [isEditingEstimate, setIsEditingEstimate] = useState(false);
  const [estimateDraft, setEstimateDraft] = useState("");
  const estimateCancelledRef = useRef(false);

  const task = data?.task;
  const worklogs = data?.worklogs ?? [];
  const parentPbi = task ? pbis.find((item) => item.id === task.pbi.id) : null;
  const effectiveIsLocked = isLocked || Boolean(parentPbi?.isLocked);
  const isControlsDisabled = updateTaskMutation.isPending || effectiveIsLocked;

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleUpdate = async (patch: UpdateTaskRequest) => {
    if (!task) return;
    try {
      await updateTaskMutation.mutateAsync({ taskId: task.id, data: patch });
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

  const startEditingEstimate = () => {
    if (!task) return;
    estimateCancelledRef.current = false;
    setEstimateDraft(
      task.estimatedTimeHour !== null && task.estimatedTimeHour !== undefined
        ? String(task.estimatedTimeHour)
        : "",
    );
    setIsEditingEstimate(true);
  };

  const commitEstimate = () => {
    if (estimateCancelledRef.current) {
      estimateCancelledRef.current = false;
      setIsEditingEstimate(false);
      return;
    }
    setIsEditingEstimate(false);
    if (!task) return;

    const trimmed = estimateDraft.trim();
    if (trimmed === "") {
      if (task.estimatedTimeHour !== null) {
        void handleUpdate({ estimatedTimeHour: null });
      }
      return;
    }

    const parsed = Number.parseFloat(trimmed);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed !== task.estimatedTimeHour) {
      void handleUpdate({ estimatedTimeHour: parsed });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 border-l border-border bg-modal p-0 sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            {task ? (
              <div className="flex items-center gap-2">
                <TaskCodeBadge code={task.code} isDebt={task.isDebt} />
                {effectiveIsLocked && (
                  <PbiLockedBadge lockedAt={parentPbi?.lockedAt} />
                )}
              </div>
            ) : (
              <Skeleton className="h-5 w-20 rounded-md bg-white/[0.06]" />
            )}
          </div>

          <div className="flex items-center gap-1">
            {task && (
              <Link
                to={`/projects/${projectId}/tasks/${task.id}`}
                title={t("sprint.board.openFullTask")}
                aria-label={t("sprint.board.openFullTask")}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
              >
                <ArrowUpRightIcon className="size-4" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label={t("common.cancel")}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
            >
              <XIcon className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {isLoading && (
            <div className="space-y-4">
              <Skeleton className="h-7 w-3/4 rounded-lg bg-white/[0.06]" />
              <Skeleton className="h-20 w-full rounded-lg bg-white/[0.06]" />
              <Skeleton className="h-36 w-full rounded-xl bg-white/[0.06]" />
            </div>
          )}

          {isError && (
            <ApiErrorState
              title={t("task.detail.loadErrorTitle")}
              errorCode={errorCode}
              onRetry={() => refetch()}
            />
          )}

          {!isLoading && !isError && task && (
            <>
              <QuickPreviewInlineHeader
                key={task.id}
                task={task}
                isUpdating={updateTaskMutation.isPending}
                isLocked={effectiveIsLocked}
                onUpdate={handleUpdate}
              />

              <div className="space-y-2.5 border-t border-border pt-4">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("task.detail.propertiesTitle")}
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("task.fields.status")}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={isControlsDisabled}
                        render={
                          <button
                            type="button"
                            className="flex w-full items-center justify-between gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                          />
                        }
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <TaskStatusIcon
                            status={normalizeTaskStatus(task.status)}
                          />
                          <span className="truncate">
                            {t(
                              `pbi.status.${normalizeTaskStatus(task.status)}`,
                            )}
                          </span>
                        </span>
                        <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-40 rounded-xl border border-border bg-popover p-1 shadow-xl"
                      >
                        {TASK_STATUS_OPTIONS.map((option) => (
                          <DropdownMenuItem
                            key={option}
                            onClick={() => {
                              if (
                                option !== normalizeTaskStatus(task.status)
                              ) {
                                void handleUpdate({ status: option });
                              }
                            }}
                            className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                          >
                            <TaskStatusIcon status={option} />
                            <span>{t(`pbi.status.${option}`)}</span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("task.fields.workType")}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={isControlsDisabled}
                        render={
                          <button
                            type="button"
                            className="flex w-full items-center justify-between gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                          />
                        }
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <TagIcon className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate">
                            {t(
                              `task.workType.${normalizeTaskWorkType(task.workType)}`,
                            )}
                          </span>
                        </span>
                        <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-44 rounded-xl border border-border bg-popover p-1 shadow-xl"
                      >
                        {TASK_WORK_TYPE_OPTIONS.map((option) => (
                          <DropdownMenuItem
                            key={option}
                            onClick={() => {
                              if (
                                option !== normalizeTaskWorkType(task.workType)
                              ) {
                                void handleUpdate({ workType: option });
                              }
                            }}
                            className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                          >
                            {t(`task.workType.${option}`)}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("task.fields.assignee")}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={isControlsDisabled}
                        render={
                          <button
                            type="button"
                            className="flex w-full items-center justify-between gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                          />
                        }
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <UserIcon className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate">
                            {task.assignee
                              ? task.assignee.name
                              : t("task.fields.unassigned")}
                          </span>
                        </span>
                        <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="max-h-60 w-44 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
                      >
                        <DropdownMenuItem
                          onClick={() => {
                            if (task.assignee) {
                              void handleUpdate({ assigneeId: null });
                            }
                          }}
                          className="rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground focus:bg-white/[0.06] focus:text-foreground"
                        >
                          {t("task.fields.unassigned")}
                        </DropdownMenuItem>
                        {members.map((member) => (
                          <DropdownMenuItem
                            key={member.userId}
                            onClick={() => {
                              if (task.assignee?.id !== member.userId) {
                                void handleUpdate({
                                  assigneeId: member.userId,
                                });
                              }
                            }}
                            className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                          >
                            <span className="truncate">{member.name}</span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("task.fields.estimate")}
                    </span>
                    {isEditingEstimate ? (
                      <div className="flex items-center gap-1 rounded-md border border-foreground/25 bg-surface-inset px-2.5 py-1">
                        <ClockIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          autoFocus
                          value={estimateDraft}
                          onChange={(event) =>
                            setEstimateDraft(event.target.value)
                          }
                          onBlur={commitEstimate}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              event.currentTarget.blur();
                            } else if (event.key === "Escape") {
                              event.preventDefault();
                              estimateCancelledRef.current = true;
                              setIsEditingEstimate(false);
                            }
                          }}
                          className="w-full bg-transparent font-mono text-xs text-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                        <span className="text-[11px] text-muted-foreground">
                          {t("task.detail.hoursUnit")}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isControlsDisabled}
                        onClick={startEditingEstimate}
                        className="flex w-full items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 font-mono text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                      >
                        <ClockIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <span>{task.estimatedTimeHour ?? "—"}</span>
                        <span className="text-muted-foreground">
                          {t("task.detail.hoursUnit")}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("task.fields.priority")}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={isControlsDisabled}
                        render={
                          <button
                            type="button"
                            className="flex w-full items-center justify-between gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                          />
                        }
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <SignalHighIcon className="size-3.5 shrink-0 text-muted-foreground" />
                          <span>
                            {t(
                              `pbi.priority.${normalizePbiPriority(task.priority)}`,
                            )}
                          </span>
                        </span>
                        <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-40 rounded-xl border border-border bg-popover p-1 shadow-xl"
                      >
                        {PBI_PRIORITY_OPTIONS.map((option) => (
                          <DropdownMenuItem
                            key={option}
                            onClick={() => {
                              if (
                                option !== normalizePbiPriority(task.priority)
                              ) {
                                void handleUpdate({ priority: option });
                              }
                            }}
                            className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                          >
                            {t(`pbi.priority.${option}`)}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("task.fields.startDate")}
                    </span>
                    <DatePicker
                      value={task.startDate ?? null}
                      disabled={isControlsDisabled}
                      onChange={(next) =>
                        void handleUpdate({ startDate: next })
                      }
                      placeholder={t("task.fields.selectDate")}
                      clearLabel={t("task.fields.clearDate")}
                      ariaLabel={t("task.fields.startDate")}
                      locale={locale}
                      align="start"
                      className="w-full py-1.5"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("task.fields.dueDate")}
                    </span>
                    <DatePicker
                      value={task.dueDate ?? null}
                      disabled={isControlsDisabled}
                      onChange={(next) => void handleUpdate({ dueDate: next })}
                      placeholder={t("task.fields.selectDate")}
                      clearLabel={t("task.fields.clearDate")}
                      ariaLabel={t("task.fields.dueDate")}
                      locale={locale}
                      align="end"
                      className="w-full py-1.5"
                    />
                  </div>
                </div>
              </div>

              <TaskWorklogSection
                projectId={projectId}
                taskId={task.id}
                worklogs={worklogs}
                estimatedTimeHour={task.estimatedTimeHour}
                members={members}
                isLocked={effectiveIsLocked}
              />

              <div className="space-y-2 border-t border-border pt-4">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("sprint.board.hierarchy")}
                </span>
                <div className="space-y-1.5 rounded-xl border border-border bg-surface p-3 text-xs">
                  <Link
                    to={`/projects/${projectId}/pbis/${task.pbi.id}`}
                    className="flex items-center justify-between gap-2 text-foreground-secondary transition-colors hover:text-foreground"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <ListChecksIcon className="size-3.5 shrink-0 text-info" />
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                        {task.pbi.code}
                      </span>
                      <span className="truncate font-medium">
                        {task.pbi.name}
                      </span>
                    </span>
                    <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
                  </Link>

                  {parentPbi?.epic && (
                    <Link
                      to={`/projects/${projectId}/epics/${parentPbi.epic.id}`}
                      className="flex items-center justify-between gap-2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2">
                        <LayersIcon className="size-3.5 shrink-0" />
                        <span className="truncate">{parentPbi.epic.name}</span>
                      </span>
                      <ArrowUpRightIcon className="size-3.5 shrink-0" />
                    </Link>
                  )}

                  {task.sprint && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <CalendarIcon className="size-3.5 shrink-0" />
                      <span className="truncate">{task.sprint.name}</span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
