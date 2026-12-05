import { useTranslation } from "react-i18next";
import { InboxIcon } from "lucide-react";
import type { TaskResponse, TaskStatus } from "../../../types";
import {
  TASK_STATUS_OPTIONS,
  TaskStatusIcon,
  normalizeTaskStatus,
} from "../../task/TaskMetadataBadges";
import { SprintKanbanCard } from "./SprintKanbanCard";

const COLUMN_EMPTY_STATE_KEYS = {
  TODO: {
    titleKey: "sprint.board.emptyByStatus.TODO.title",
    descriptionKey: "sprint.board.emptyByStatus.TODO.description",
  },
  INPROGRESS: {
    titleKey: "sprint.board.emptyByStatus.INPROGRESS.title",
    descriptionKey: "sprint.board.emptyByStatus.INPROGRESS.description",
  },
  INREVIEW: {
    titleKey: "sprint.board.emptyByStatus.INREVIEW.title",
    descriptionKey: "sprint.board.emptyByStatus.INREVIEW.description",
  },
  DONE: {
    titleKey: "sprint.board.emptyByStatus.DONE.title",
    descriptionKey: "sprint.board.emptyByStatus.DONE.description",
  },
} as const satisfies Record<
  TaskStatus,
  { titleKey: string; descriptionKey: string }
>;

type SprintKanbanBoardProps = {
  projectId: string;
  tasks: TaskResponse[];
  epicNameByPbiId: Map<string, string>;
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
};

export const SprintKanbanBoard = ({
  projectId,
  tasks,
  epicNameByPbiId,
  selectedTaskId,
  onSelectTask,
}: SprintKanbanBoardProps) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      {TASK_STATUS_OPTIONS.map((columnStatus) => {
        const columnTasks = tasks.filter(
          (task) => normalizeTaskStatus(task.status) === columnStatus,
        );
        const emptyCopy = COLUMN_EMPTY_STATE_KEYS[columnStatus];

        return (
          <div
            key={columnStatus}
            className="flex min-h-72 min-w-0 flex-col rounded-xl border border-border/70 bg-surface-inset/45 p-2"
          >
            <div className="mb-2 flex h-7 items-center gap-2 px-1.5">
              <TaskStatusIcon status={columnStatus} className="shrink-0" />
              <span className="truncate text-xs font-medium text-foreground">
                {t(`pbi.status.${columnStatus}`)}
              </span>
              <span className="rounded bg-surface-elevated/60 px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums text-muted-foreground/80">
                {columnTasks.length}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-2">
              {columnTasks.length === 0 ? (
                <div className="flex flex-col items-center gap-1.5 px-3 pt-6 pb-4 text-center">
                  <InboxIcon className="size-5 text-muted-foreground/70" />
                  <p className="text-xs font-medium text-foreground-secondary">
                    {t(emptyCopy.titleKey)}
                  </p>
                  <p className="text-[11px] text-muted-foreground/70">
                    {t(emptyCopy.descriptionKey)}
                  </p>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <SprintKanbanCard
                    key={task.id}
                    projectId={projectId}
                    task={task}
                    epicName={epicNameByPbiId.get(task.pbi.id) ?? null}
                    isSelected={selectedTaskId === task.id}
                    onSelect={onSelectTask}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
