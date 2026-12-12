import { useTranslation } from "react-i18next";
import { useDraggable } from "@dnd-kit/react";
import {
  ArrowUpRightIcon,
  GaugeIcon,
  LayersIcon,
  ListChecksIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { PbiPriority, PbiResponse } from "../../../types";
import {
  PbiLockedBadge,
  normalizePbiPriority,
} from "../../pbi/PbiMetadataBadges";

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

type SprintPbiKanbanCardProps = {
  projectId: string;
  pbi: PbiResponse;
  taskStats?: { total: number; done: number };
  isSelected?: boolean;
  isDragging?: boolean;
  isOverlay?: boolean;
  onSelect: (pbiId: string) => void;
};

export const SprintPbiKanbanCard = ({
  projectId,
  pbi,
  taskStats,
  isSelected = false,
  isDragging = false,
  isOverlay = false,
  onSelect,
}: SprintPbiKanbanCardProps) => {
  const { t } = useTranslation();
  const priority = normalizePbiPriority(pbi.priority);
  const priorityStyle = CARD_PRIORITY_STYLE[priority];

  const hasStoryPoints =
    pbi.storyPoints !== null && pbi.storyPoints !== undefined;
  const hasTasks = Boolean(taskStats && taskStats.total > 0);
  const allTasksDone =
    Boolean(taskStats && taskStats.total > 0 && taskStats.done === taskStats.total);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(event) => {
        event.stopPropagation();
        if (!isDragging) {
          onSelect(pbi.id);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(pbi.id);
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
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium tracking-tight text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-info"
            />
            <span>{pbi.code}</span>
          </span>
          {pbi.isLocked && <PbiLockedBadge compact lockedAt={pbi.lockedAt} />}

          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  to={`/projects/${projectId}/pbis/${pbi.id}`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={(event) => event.stopPropagation()}
                  aria-label={t("sprint.board.openFullPbi")}
                  className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity duration-150 hover:bg-foreground/[0.08] hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/40 group-hover:opacity-100 group-focus-within:opacity-100"
                />
              }
            >
              <ArrowUpRightIcon className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent>{t("sprint.board.openFullPbi")}</TooltipContent>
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
        {pbi.title}
      </p>

      {pbi.epic?.name && (
        <div className="space-y-1 text-[11px] text-muted-foreground/85">
          <div className="flex min-w-0 items-center gap-1.5">
            <LayersIcon className="size-3 shrink-0 text-muted-foreground/60" />
            <span className="truncate">{pbi.epic.name}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11px]">
        <div className="flex items-center gap-2 font-mono">
          <span
            className={cn(
              "inline-flex items-center gap-1",
              hasStoryPoints
                ? "text-foreground-subtle"
                : "text-muted-foreground/55",
            )}
          >
            <GaugeIcon className="size-3 text-muted-foreground/60" />
            <span>{hasStoryPoints ? `${pbi.storyPoints} SP` : "—"}</span>
          </span>

          {hasTasks && taskStats && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium",
                allTasksDone
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-indigo-400/10 text-indigo-300",
              )}
            >
              <ListChecksIcon className="size-2.5" />
              <span>
                {taskStats.done}/{taskStats.total}
              </span>
            </span>
          )}
        </div>

        <span className="inline-flex max-w-32 items-center gap-1.5 text-foreground-subtle">
          <span
            aria-hidden="true"
            className="flex size-4.5 shrink-0 items-center justify-center rounded-full border border-border/80 bg-surface-elevated text-[9.5px] font-medium text-foreground-secondary"
          >
            {pbi.createdBy.name[0]?.toUpperCase() ?? "?"}
          </span>
          <span className="truncate">{pbi.createdBy.name}</span>
        </span>
      </div>
    </div>
  );
};

type DraggableSprintPbiKanbanCardProps = {
  projectId: string;
  pbi: PbiResponse;
  taskStats?: { total: number; done: number };
  isSelected?: boolean;
  onSelect: (pbiId: string) => void;
};

export const DraggableSprintPbiKanbanCard = ({
  projectId,
  pbi,
  taskStats,
  isSelected,
  onSelect,
}: DraggableSprintPbiKanbanCardProps) => {
  const { ref, isDragging } = useDraggable({
    id: pbi.id,
    type: "pbi-item",
    disabled: Boolean(pbi.isLocked),
  });

  return (
    <div ref={ref} className="touch-none">
      <SprintPbiKanbanCard
        projectId={projectId}
        pbi={pbi}
        taskStats={taskStats}
        isSelected={isSelected}
        isDragging={isDragging}
        onSelect={onSelect}
      />
    </div>
  );
};
