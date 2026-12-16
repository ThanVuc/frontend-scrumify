import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  GaugeIcon,
  LayersIcon,
  Loader2Icon,
  PlusIcon,
  SignalHighIcon,
  XIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  ApiErrorState,
  MarkdownContent,
  MarkdownEditor,
} from "@/components/common";
import { Button } from "@/components/ui/button";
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
import { usePbiDetail, useUpdatePbi } from "../../../hooks";
import type {
  EpicResponse,
  PbiResponse,
  UpdatePbiRequest,
} from "../../../types";
import {
  PBI_PRIORITY_OPTIONS,
  PBI_STATUS_OPTIONS,
  PbiLockedBadge,
  PbiStatusIcon,
  normalizePbiPriority,
  normalizePbiStatus,
} from "../../pbi/PbiMetadataBadges";

type QuickPreviewPbiInlineHeaderProps = {
  pbi: PbiResponse;
  isUpdating: boolean;
  isLocked?: boolean;
  onUpdate: (patch: UpdatePbiRequest) => Promise<void>;
};

const QuickPreviewPbiInlineHeader = ({
  pbi,
  isUpdating,
  isLocked = false,
  onUpdate,
}: QuickPreviewPbiInlineHeaderProps) => {
  const { t } = useTranslation();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(pbi.title);
  const titleCancelledRef = useRef(false);

  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState(
    pbi.description ?? "",
  );
  const descriptionDraftRef = useRef(pbi.description ?? "");
  const descriptionCancelledRef = useRef(false);

  const startEditingTitle = () => {
    titleCancelledRef.current = false;
    setTitleDraft(pbi.title);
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

    if (!trimmed || trimmed === pbi.title) {
      return;
    }

    void onUpdate({ title: trimmed });
  };

  const startEditingDescription = () => {
    const initial = pbi.description ?? "";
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

    const current = pbi.description ?? "";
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
            {pbi.title}
          </h2>
        ) : (
          <button
            type="button"
            onClick={startEditingTitle}
            title={t("pbi.detail.clickToEdit")}
            className="-mx-2 w-full cursor-text rounded-md px-2 py-1 text-left text-base font-semibold leading-snug text-foreground transition-colors hover:bg-foreground/[0.04]"
          >
            {pbi.title}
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
            {pbi.description ? (
              <MarkdownContent
                content={pbi.description}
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
            {pbi.description ? (
              <MarkdownContent
                content={pbi.description}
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

type SprintPbiQuickPreviewSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  pbiId: string | null;
  isLocked?: boolean;
  epics: EpicResponse[];
  onAddTask?: (pbiId: string) => void;
  onSelectTask?: (taskId: string) => void;
};

export const SprintPbiQuickPreviewSheet = ({
  open,
  onOpenChange,
  projectId,
  pbiId,
  isLocked: isSheetLocked = false,
  epics,
  onAddTask,
  onSelectTask,
}: SprintPbiQuickPreviewSheetProps) => {
  const { t } = useTranslation();

  const { data, isLoading, isError, error, refetch } = usePbiDetail(
    open && pbiId ? pbiId : undefined,
  );
  const updatePbiMutation = useUpdatePbi(projectId);

  const [isEditingPoints, setIsEditingPoints] = useState(false);
  const [pointsDraft, setPointsDraft] = useState("");
  const pointsCancelledRef = useRef(false);

  const pbi = data?.pbi;
  const isLocked = isSheetLocked || Boolean(pbi?.isLocked);
  const isControlsDisabled = updatePbiMutation.isPending || isLocked;
  const tasks = data?.tasks ?? [];

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleUpdate = async (patch: UpdatePbiRequest) => {
    if (!pbi) return;
    try {
      await updatePbiMutation.mutateAsync({ pbiId: pbi.id, data: patch });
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

  const startEditingPoints = () => {
    if (!pbi) return;
    pointsCancelledRef.current = false;
    setPointsDraft(
      pbi.storyPoints !== null && pbi.storyPoints !== undefined
        ? String(pbi.storyPoints)
        : "",
    );
    setIsEditingPoints(true);
  };

  const commitPoints = () => {
    if (pointsCancelledRef.current) {
      pointsCancelledRef.current = false;
      setIsEditingPoints(false);
      return;
    }
    setIsEditingPoints(false);
    if (!pbi) return;

    const trimmed = pointsDraft.trim();
    if (trimmed === "") {
      if (pbi.storyPoints !== null) {
        void handleUpdate({ storyPoints: null });
      }
      return;
    }

    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed !== pbi.storyPoints) {
      void handleUpdate({ storyPoints: parsed });
    }
  };

  const currentEpicId = pbi?.epic?.id ?? pbi?.epicId ?? null;
  const currentEpicName =
    pbi?.epic?.name ??
    (currentEpicId ? epics.find((e) => e.id === currentEpicId)?.name : null) ??
    null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 border-l border-border bg-modal p-0 sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            {pbi ? (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs font-medium text-foreground">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-info"
                  />
                  {pbi.code}
                </span>
                {isLocked && <PbiLockedBadge lockedAt={pbi.lockedAt} />}
              </>
            ) : (
              <Skeleton className="h-5 w-20 rounded-md bg-white/[0.06]" />
            )}
          </div>

          <div className="flex items-center gap-1">
            {pbi && (
              <Link
                to={`/projects/${projectId}/pbis/${pbi.id}`}
                title={t("sprint.board.openFullPbi")}
                aria-label={t("sprint.board.openFullPbi")}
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
              title={t("pbi.detail.loadErrorTitle")}
              errorCode={errorCode}
              onRetry={() => refetch()}
            />
          )}

          {!isLoading && !isError && pbi && (
            <>
              <QuickPreviewPbiInlineHeader
                key={pbi.id}
                pbi={pbi}
                isUpdating={updatePbiMutation.isPending}
                isLocked={isLocked}
                onUpdate={handleUpdate}
              />

              <div className="space-y-2.5 border-t border-border pt-4">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("pbi.detail.propertiesTitle")}
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("pbi.fields.status")}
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
                          <PbiStatusIcon
                            status={normalizePbiStatus(pbi.status)}
                          />
                          <span className="truncate">
                            {t(
                              `pbi.status.${normalizePbiStatus(pbi.status)}`,
                            )}
                          </span>
                        </span>
                        <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-40 rounded-xl border border-border bg-popover p-1 shadow-xl"
                      >
                        {PBI_STATUS_OPTIONS.map((option) => (
                          <DropdownMenuItem
                            key={option}
                            onClick={() => {
                              if (
                                option !== normalizePbiStatus(pbi.status)
                              ) {
                                void handleUpdate({ status: option });
                              }
                            }}
                            className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                          >
                            <PbiStatusIcon status={option} />
                            <span>{t(`pbi.status.${option}`)}</span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("pbi.fields.priority")}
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
                              `pbi.priority.${normalizePbiPriority(pbi.priority)}`,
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
                                option !== normalizePbiPriority(pbi.priority)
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
                      {t("pbi.fields.storyPoints")}
                    </span>
                    {isEditingPoints ? (
                      <div className="flex items-center gap-1 rounded-md border border-foreground/25 bg-surface-inset px-2.5 py-1">
                        <GaugeIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <input
                          type="number"
                          min={0}
                          step={1}
                          autoFocus
                          value={pointsDraft}
                          onChange={(event) =>
                            setPointsDraft(event.target.value)
                          }
                          onBlur={commitPoints}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              event.currentTarget.blur();
                            } else if (event.key === "Escape") {
                              event.preventDefault();
                              pointsCancelledRef.current = true;
                              setIsEditingPoints(false);
                            }
                          }}
                          className="w-full bg-transparent font-mono text-xs text-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                        <span className="text-[11px] text-muted-foreground">
                          SP
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isControlsDisabled}
                        onClick={startEditingPoints}
                        className="flex w-full items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 font-mono text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                      >
                        <GaugeIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <span>{pbi.storyPoints ?? "—"}</span>
                        <span className="text-muted-foreground">SP</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] text-muted-foreground">
                      {t("pbi.fields.epic")}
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
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <LayersIcon className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate">
                            {currentEpicName ?? t("pbi.fields.noEpic")}
                          </span>
                        </span>
                        <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="max-h-60 w-48 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
                      >
                        <DropdownMenuItem
                          onClick={() => {
                            if (currentEpicId !== null) {
                              void handleUpdate({ epicId: null });
                            }
                          }}
                          className="rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground focus:bg-white/[0.06] focus:text-foreground"
                        >
                          {t("pbi.fields.noEpic")}
                        </DropdownMenuItem>
                        {epics.map((epic) => (
                          <DropdownMenuItem
                            key={epic.id}
                            onClick={() => {
                              if (currentEpicId !== epic.id) {
                                void handleUpdate({ epicId: epic.id });
                              }
                            }}
                            className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                          >
                            <span className="truncate">{epic.name}</span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-border pt-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {t("pbi.detail.tasksTitle")}
                    </span>
                    <span className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
                      {tasks.length}
                    </span>
                  </div>
                  {onAddTask && (
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={isLocked}
                      onClick={() => onAddTask(pbi.id)}
                      className="h-6 gap-1 rounded-md border-border bg-surface-elevated px-2 text-[11px] text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                    >
                      <PlusIcon className="size-3" />
                      <span>{t("pbi.detail.addTask")}</span>
                    </Button>
                  )}
                </div>

                {tasks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-surface px-3 py-4 text-center text-xs text-muted-foreground">
                    {t("pbi.detail.noTasks")}
                  </div>
                ) : (
                  <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => onSelectTask?.(task.id)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onSelectTask?.(task.id);
                          }
                        }}
                        className="group flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-xs transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <PbiStatusIcon
                            status={task.status}
                            className="shrink-0"
                          />
                          {task.code && (
                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                              {task.code}
                            </span>
                          )}
                          <span className="truncate font-medium text-foreground">
                            {task.title}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {task.assignee?.name && (
                            <span className="max-w-20 truncate text-[11px] text-muted-foreground">
                              {task.assignee.name}
                            </span>
                          )}
                          <Link
                            to={`/projects/${projectId}/tasks/${task.id}`}
                            onClick={(event) => event.stopPropagation()}
                            title={t("sprint.board.openFullTask")}
                            aria-label={t("sprint.board.openFullTask")}
                            className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-white/[0.08] hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
                          >
                            <ArrowUpRightIcon className="size-3.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {(currentEpicId || pbi.sprint) && (
                <div className="space-y-2 border-t border-border pt-4">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t("sprint.board.hierarchy")}
                  </span>
                  <div className="space-y-1.5 rounded-xl border border-border bg-surface p-3 text-xs">
                    {currentEpicId && currentEpicName && (
                      <Link
                        to={`/projects/${projectId}/epics/${currentEpicId}`}
                        className="flex items-center justify-between gap-2 text-foreground-secondary transition-colors hover:text-foreground"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <LayersIcon className="size-3.5 shrink-0 text-info" />
                          <span className="truncate font-medium">
                            {currentEpicName}
                          </span>
                        </span>
                        <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
                      </Link>
                    )}

                    {pbi.sprint && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CalendarIcon className="size-3.5 shrink-0" />
                        <span className="truncate">{pbi.sprint.name}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
