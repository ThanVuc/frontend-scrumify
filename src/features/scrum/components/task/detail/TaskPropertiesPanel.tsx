import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArchiveIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  ClockIcon,
  GaugeIcon,
  LayersIcon,
  RefreshCwIcon,
  SignalHighIcon,
  TagIcon,
  UserIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { useProjectPbis } from "../../../hooks";
import { ScrumCodePropertyRow } from "../../ScrumCodePropertyRow";
import type {
  ProjectDetailResponse,
  TaskResponse,
  UpdateTaskRequest,
  WorklogResponse,
} from "../../../types";
import {
  PBI_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  TASK_WORK_TYPE_OPTIONS,
  TaskStatusIcon,
  normalizePbiPriority,
  normalizeTaskStatus,
  normalizeTaskWorkType,
} from "../TaskMetadataBadges";
import { TaskWorklogSection } from "./TaskWorklogSection";

const formatShortDate = (value: string, locale: string): string => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
};

type TaskPropertiesPanelProps = {
  projectId: string;
  task: TaskResponse;
  worklogs: WorklogResponse[];
  project?: ProjectDetailResponse;
  isUpdating: boolean;
  isLocked?: boolean;
  onUpdate: (data: UpdateTaskRequest) => Promise<void>;
  onArchive: () => void;
};

export const TaskPropertiesPanel = ({
  projectId,
  task,
  worklogs,
  project,
  isUpdating,
  isLocked = false,
  onUpdate,
  onArchive,
}: TaskPropertiesPanelProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const isControlsDisabled = isUpdating || isLocked;

  const [isEditingEstimate, setIsEditingEstimate] = useState(false);
  const [estimateDraft, setEstimateDraft] = useState(
    task.estimatedTimeHour !== null && task.estimatedTimeHour !== undefined
      ? String(task.estimatedTimeHour)
      : "",
  );
  const estimateCancelledRef = useRef(false);

  const normalizedStatus = normalizeTaskStatus(task.status);
  const normalizedPriority = normalizePbiPriority(task.priority);
  const normalizedWorkType = normalizeTaskWorkType(task.workType);

  const members = project?.members ?? [];
  const { data: backlog } = useProjectPbis(projectId);
  const pbis = (backlog?.pbis ?? []).filter(
    (item) => !item.isLocked || item.id === task.pbi.id,
  );

  const startEditingEstimate = () => {
    estimateCancelledRef.current = false;
    setEstimateDraft(
      task.estimatedTimeHour !== null && task.estimatedTimeHour !== undefined
        ? String(task.estimatedTimeHour)
        : "",
    );
    setIsEditingEstimate(true);
  };

  const commitEstimate = async () => {
    if (estimateCancelledRef.current) {
      estimateCancelledRef.current = false;
      setIsEditingEstimate(false);
      return;
    }

    setIsEditingEstimate(false);
    const trimmed = estimateDraft.trim();
    const nextValue = trimmed === "" ? null : Number.parseFloat(trimmed);

    if (
      nextValue !== null &&
      (Number.isNaN(nextValue) || nextValue < 0)
    ) {
      return;
    }

    if (nextValue === (task.estimatedTimeHour ?? null)) {
      return;
    }

    await onUpdate({ estimatedTimeHour: nextValue });
  };

  return (
    <aside className="w-full shrink-0 space-y-4 rounded-xl border border-border bg-surface p-4 lg:w-80">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t("task.detail.propertiesTitle")}
      </h2>

      <div className="space-y-3 text-xs">
        <ScrumCodePropertyRow code={task.code} isDebt={task.isDebt} />

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <TaskStatusIcon status={normalizedStatus} />
            {t("task.fields.status")}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isControlsDisabled}
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <TaskStatusIcon status={normalizedStatus} />
              <span>{t(`pbi.status.${normalizedStatus}`)}</span>
              <ChevronDownIcon className="size-3 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {TASK_STATUS_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => {
                    if (option !== normalizedStatus) {
                      onUpdate({ status: option });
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

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <TagIcon className="size-3.5" />
            {t("task.fields.workType")}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isControlsDisabled}
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <span>{t(`task.workType.${normalizedWorkType}`)}</span>
              <ChevronDownIcon className="size-3 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {TASK_WORK_TYPE_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => {
                    if (option !== normalizedWorkType) {
                      onUpdate({ workType: option });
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

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <UserIcon className="size-3.5" />
            {t("task.fields.assignee")}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isControlsDisabled}
              render={
                <button
                  type="button"
                  className="inline-flex max-w-40 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              {task.assignee?.name ? (
                <>
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-[9px] font-semibold text-foreground">
                    {task.assignee.name[0]?.toUpperCase() ?? "?"}
                  </span>
                  <span className="truncate">{task.assignee.name}</span>
                </>
              ) : (
                <span className="truncate text-muted-foreground">
                  {t("task.fields.unassigned")}
                </span>
              )}
              <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="max-h-60 w-48 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              <DropdownMenuItem
                onClick={() => {
                  if (task.assignee) {
                    onUpdate({ assigneeId: null });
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
                      onUpdate({ assigneeId: member.userId });
                    }
                  }}
                  className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-[9px] font-semibold text-foreground">
                    {member.name[0]?.toUpperCase() ?? "?"}
                  </span>
                  <span className="truncate">{member.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <GaugeIcon className="size-3.5" />
            {t("task.fields.estimate")}
          </span>

          {isEditingEstimate ? (
            <div className="inline-flex items-center gap-1 rounded-md border border-foreground/25 bg-surface-inset px-2 py-0.5">
              <input
                type="number"
                min={0}
                step="0.5"
                autoFocus
                value={estimateDraft}
                onChange={(event) => setEstimateDraft(event.target.value)}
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
                aria-label={t("task.fields.estimate")}
                className="w-12 bg-transparent text-center font-mono text-xs text-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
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
              className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-elevated px-2.5 py-1 font-mono text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
            >
              <span>{task.estimatedTimeHour ?? "—"}</span>
              <span className="text-muted-foreground">
                {t("task.detail.hoursUnit")}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <SignalHighIcon className="size-3.5" />
            {t("task.fields.priority")}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isControlsDisabled}
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <span>{t(`pbi.priority.${normalizedPriority}`)}</span>
              <ChevronDownIcon className="size-3 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-40 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {PBI_PRIORITY_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => {
                    if (option !== normalizedPriority) {
                      onUpdate({ priority: option });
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

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-destructive"
            />
            {t("task.fields.debt")}
          </span>
          <Switch
            checked={Boolean(task.isDebt)}
            disabled={isControlsDisabled}
            onCheckedChange={(checked) => onUpdate({ isDebt: checked })}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <LayersIcon className="size-3.5" />
            <span>{t("task.fields.parentPbi")}</span>
            <Link
              to={`/projects/${projectId}/pbis/${task.pbi.id}`}
              title={t("task.detail.openPbi")}
              aria-label={t("task.detail.openPbi")}
              className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
            >
              <ArrowUpRightIcon className="size-3.5" />
            </Link>
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isControlsDisabled}
              render={
                <button
                  type="button"
                  className="inline-flex max-w-36 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <span className="truncate font-mono">{task.pbi.code}</span>
              <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="max-h-60 w-56 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {pbis.map((pbi) => (
                <DropdownMenuItem
                  key={pbi.id}
                  onClick={() => {
                    if (pbi.id !== task.pbi.id) {
                      onUpdate({ pbiId: pbi.id });
                    }
                  }}
                  className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {pbi.code}
                  </span>
                  <span className="truncate">{pbi.title}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <CalendarIcon className="size-3.5" />
            <span>{t("task.fields.sprint")}</span>
            {task.sprint && (
              <Link
                to={
                  project?.activeSprint?.id === task.sprint.id
                    ? `/projects/${projectId}/sprints/active`
                    : `/projects/${projectId}/sprints`
                }
                title={t("pbi.detail.openSprint")}
                aria-label={t("pbi.detail.openSprint")}
                className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
              >
                <ArrowUpRightIcon className="size-3.5" />
              </Link>
            )}
          </span>
          <span className="max-w-36 truncate rounded-md border border-border bg-surface-elevated/60 px-2.5 py-1 text-xs text-muted-foreground">
            {task.sprint ? task.sprint.name : t("pbi.fields.noSprint")}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <CalendarIcon className="size-3.5" />
            {t("task.fields.startDate")}
          </span>
          <DatePicker
            value={task.startDate ?? null}
            disabled={isControlsDisabled}
            onChange={(next) => onUpdate({ startDate: next })}
            placeholder={t("task.fields.selectDate")}
            clearLabel={t("task.fields.clearDate")}
            ariaLabel={t("task.fields.startDate")}
            locale={locale}
            align="end"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <CalendarIcon className="size-3.5" />
            {t("task.fields.dueDate")}
          </span>
          <DatePicker
            value={task.dueDate ?? null}
            disabled={isControlsDisabled}
            onChange={(next) => onUpdate({ dueDate: next })}
            placeholder={t("task.fields.selectDate")}
            clearLabel={t("task.fields.clearDate")}
            ariaLabel={t("task.fields.dueDate")}
            locale={locale}
            align="end"
          />
        </div>
      </div>

      <TaskWorklogSection
        projectId={projectId}
        taskId={task.id}
        worklogs={worklogs}
        estimatedTimeHour={task.estimatedTimeHour}
        members={members}
        isLocked={isLocked}
      />

      <div className="space-y-2 border-t border-border pt-3 text-xs">
        <div className="flex items-center justify-between gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <UserIcon className="size-3.5" />
            {t("pbi.fields.createdBy")}
          </span>
          <span className="inline-flex max-w-36 items-center gap-1.5 text-foreground-secondary">
            <span
              aria-hidden="true"
              className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated text-[10px] font-semibold text-foreground"
            >
              {task.createdBy.name[0]?.toUpperCase() ?? "?"}
            </span>
            <span className="truncate">{task.createdBy.name}</span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <ClockIcon className="size-3.5" />
            {t("pbi.detail.created")}
          </span>
          <span className="font-mono text-foreground-subtle">
            {formatShortDate(task.createdAt, locale)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <RefreshCwIcon className="size-3.5" />
            {t("pbi.detail.updated")}
          </span>
          <span className="font-mono text-foreground-subtle">
            {formatShortDate(task.updatedAt, locale)}
          </span>
        </div>
      </div>

      <div className="border-t border-border pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isControlsDisabled}
          onClick={onArchive}
          className="h-auto w-full justify-center gap-1.5 rounded-lg border-destructive/30 bg-destructive/10 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/20 hover:text-destructive"
        >
          <ArchiveIcon className="size-3.5" />
          <span>{t("task.detail.archive")}</span>
        </Button>
      </div>
    </aside>
  );
};
