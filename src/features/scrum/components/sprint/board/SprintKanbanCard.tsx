import { useTranslation } from "react-i18next";
import type { Plugins } from "@dnd-kit/abstract";
import { OptimisticSortingPlugin } from "@dnd-kit/dom/sortable";
import { useSortable } from "@dnd-kit/react/sortable";
import {
  ArrowUpRightIcon,
  ClockIcon,
  LayersIcon,
  ListChecksIcon,
  TimerIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { PbiPriority, TaskResponse, TaskStatus } from "../../../types";
import {
  TaskWorkTypeBadge,
  normalizePbiPriority,
} from "../../task/TaskMetadataBadges";

const CARD_PRIORITY_STYLE = {
  LOW: {
    badge: "bg-surface-elevated text-muted-foreground",
    dot: "bg-muted-foreground/70",
    labelKey: "pbi.priority.LOW",
  },
  MEDIUM: {
    badge: "bg-sky-500/10 text-sky-600 dark:text-sky-400/90",
    dot: "bg-sky-500/80 dark:bg-sky-400/80",
    labelKey: "pbi.priority.MEDIUM",
  },
  HIGH: {
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400/90",
    dot: "bg-rose-500/80 dark:bg-rose-400/80",
    labelKey: "pbi.priority.HIGH",
  },
  HIGHEST: {
    badge: "bg-red-500/10 text-red-600 dark:text-red-400/90",
    dot: "bg-red-500/85 dark:bg-red-400/85",
    labelKey: "pbi.priority.HIGHEST",
  },
} as const satisfies Record<
  PbiPriority,
  { badge: string; dot: string; labelKey: string }
>;

type SprintKanbanCardProps = {
  projectId: string;
  task: TaskResponse;
  epicName?: string | null;
  isSelected?: boolean;
  isDragging?: boolean;
  isOverlay?: boolean;
  onSelect: (taskId: string) => void;
};

export const SprintKanbanCard = ({
  projectId,
  task,
  epicName,
  isSelected = false,
  isDragging = false,
  isOverlay = false,
  onSelect,
}: SprintKanbanCardProps) => {
  const { t } = useTranslation();
  const priority = normalizePbiPriority(task.priority);
  const priorityStyle = CARD_PRIORITY_STYLE[priority];

  const hasEstimate =
    task.estimatedTimeHour !== null && task.estimatedTimeHour !== undefined;
  const hasLoggedHours =
    task.loggedHours !== null &&
    task.loggedHours !== undefined &&
    task.loggedHours > 0;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(event) => {
        event.stopPropagation();
        if (!isDragging) {
          onSelect(task.id);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(task.id);
        }
      }}
      className={cn(
        "group flex w-full min-w-0 cursor-pointer flex-col gap-2 rounded-lg border bg-surface px-3 py-2.5 text-left transition-[background-color,border-color,box-shadow,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:bg-surface-elevated/90",
        isOverlay
          ? "cursor-grabbing border-accent/60 bg-surface-elevated shadow-xl ring-1 ring-accent/30"
          : isDragging
            ? "border-dashed border-accent/40 opacity-35"
            : isSelected
              ? "border-accent/60 bg-surface-elevated/60 ring-1 ring-accent/25"
              : "border-border/80 hover:border-foreground/20 hover:bg-surface-elevated/70",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium tracking-tight",
              task.isDebt ? "text-destructive/90" : "text-muted-foreground",
            )}
          >
            {task.isDebt && (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-destructive/80"
              />
            )}
            <span>{task.code}</span>
          </span>

          <TaskWorkTypeBadge workType={task.workType} />

          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  to={`/projects/${projectId}/tasks/${task.id}`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={(event) => event.stopPropagation()}
                  aria-label={t("sprint.board.openFullTask")}
                  className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity duration-150 hover:bg-foreground/[0.08] hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/40 group-hover:opacity-100 group-focus-within:opacity-100"
                />
              }
            >
              <ArrowUpRightIcon className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent>{t("sprint.board.openFullTask")}</TooltipContent>
          </Tooltip>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap",
            priorityStyle.badge,
          )}
        >
          <span
            aria-hidden="true"
            className={cn("size-1.5 rounded-full", priorityStyle.dot)}
          />
          {t(priorityStyle.labelKey)}
        </span>
      </div>

      <p className="line-clamp-2 break-words text-[13.5px] font-medium leading-[1.35] text-foreground">
        {task.title}
      </p>

      <div className="space-y-1 text-[11px] text-muted-foreground/85">
        <div className="flex min-w-0 items-center gap-1.5">
          <ListChecksIcon className="size-3 shrink-0 text-muted-foreground/60" />
          <span className="truncate">
            <span className="font-mono text-muted-foreground/75">
              {task.pbi.code}
            </span>
            {" · "}
            {task.pbi.name}
          </span>
        </div>
        {epicName && (
          <div className="flex min-w-0 items-center gap-1.5">
            <LayersIcon className="size-3 shrink-0 text-muted-foreground/60" />
            <span className="truncate">{epicName}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11px]">
        <div className="flex items-center gap-2 font-mono">
          <span
            className={cn(
              "inline-flex items-center gap-1",
              hasEstimate ? "text-foreground-subtle" : "text-muted-foreground/55",
            )}
          >
            <ClockIcon className="size-3 text-muted-foreground/60" />
            <span>
              {hasEstimate
                ? `${task.estimatedTimeHour}${t("task.detail.hoursUnit")}`
                : "—"}
            </span>
          </span>

          {hasLoggedHours && (
            <span className="inline-flex items-center gap-1 rounded bg-indigo-400/10 px-1.5 py-0.5 text-[10.5px] font-medium text-indigo-300">
              <TimerIcon className="size-2.5" />
              <span>
                {task.loggedHours}
                {t("task.detail.hoursUnit")}
              </span>
            </span>
          )}
        </div>

        {task.assignee ? (
          <span className="inline-flex max-w-32 items-center gap-1.5 text-foreground-subtle">
            <span
              aria-hidden="true"
              className="flex size-4.5 shrink-0 items-center justify-center rounded-full border border-border/80 bg-surface-elevated text-[9.5px] font-medium text-foreground-secondary"
            >
              {task.assignee.name[0]?.toUpperCase() ?? "?"}
            </span>
            <span className="truncate">{task.assignee.name}</span>
          </span>
        ) : (
          <span className="text-muted-foreground/55">
            {t("task.fields.unassigned")}
          </span>
        )}
      </div>
    </div>
  );
};

type SortableSprintKanbanCardProps = {
  projectId: string;
  task: TaskResponse;
  index: number;
  columnStatus: TaskStatus;
  epicName?: string | null;
  isSelected?: boolean;
  onSelect: (taskId: string) => void;
};

const WITHOUT_DOM_OPTIMISTIC_SORTING = (defaults: Plugins) =>
  defaults.filter((plugin) => plugin !== OptimisticSortingPlugin);

export const SortableSprintKanbanCard = ({
  projectId,
  task,
  index,
  columnStatus,
  epicName,
  isSelected,
  onSelect,
}: SortableSprintKanbanCardProps) => {
  const { ref, isDragging } = useSortable({
    id: task.id,
    index,
    type: "item",
    accept: "item",
    group: columnStatus,
    plugins: WITHOUT_DOM_OPTIMISTIC_SORTING,
  });

  return (
    <div ref={ref} className="touch-none">
      <SprintKanbanCard
        projectId={projectId}
        task={task}
        epicName={epicName}
        isSelected={isSelected}
        isDragging={isDragging}
        onSelect={onSelect}
      />
    </div>
  );
};
