import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PointerActivationConstraints } from "@dnd-kit/dom";
import {
  DragDropProvider,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
} from "@dnd-kit/react";
import { InboxIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TaskResponse, TaskStatus } from "../../../types";
import {
  TASK_STATUS_OPTIONS,
  TaskStatusIcon,
  normalizeTaskStatus,
} from "../../task/TaskMetadataBadges";
import {
  SortableSprintKanbanCard,
  SprintKanbanCard,
} from "./SprintKanbanCard";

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

type ColumnMap = Record<TaskStatus, TaskResponse[]>;

const groupTasksByStatus = (tasks: TaskResponse[]): ColumnMap => {
  const grouped: ColumnMap = {
    TODO: [],
    INPROGRESS: [],
    INREVIEW: [],
    DONE: [],
  };

  for (const task of tasks) {
    grouped[normalizeTaskStatus(task.status)].push(task);
  }

  return grouped;
};

const findTaskLocation = (
  columns: ColumnMap,
  taskId: string,
): { status: TaskStatus; index: number } | null => {
  for (const status of TASK_STATUS_OPTIONS) {
    const index = columns[status].findIndex((item) => item.id === taskId);
    if (index !== -1) {
      return { status, index };
    }
  }
  return null;
};

const isTaskStatus = (value: unknown): value is TaskStatus =>
  typeof value === "string" &&
  TASK_STATUS_OPTIONS.includes(value as TaskStatus);

type KanbanColumnProps = {
  projectId: string;
  columnStatus: TaskStatus;
  columnTasks: TaskResponse[];
  epicNameByPbiId: Map<string, string>;
  selectedTaskId: string | null;
  readOnly?: boolean;
  onSelectTask: (taskId: string) => void;
};

const KanbanColumn = ({
  projectId,
  columnStatus,
  columnTasks,
  epicNameByPbiId,
  selectedTaskId,
  readOnly = false,
  onSelectTask,
}: KanbanColumnProps) => {
  const { t } = useTranslation();
  const { ref, isDropTarget } = useDroppable({
    id: columnStatus,
    type: "column",
    accept: "item",
    collisionPriority: 1,
    disabled: readOnly,
  });

  const emptyCopy = COLUMN_EMPTY_STATE_KEYS[columnStatus];

  return (
    <div
      ref={ref}
      className={cn(
        "flex min-h-72 min-w-0 flex-col rounded-xl border p-2 transition-colors duration-150",
        isDropTarget
          ? "border-accent/40 bg-accent/[0.04]"
          : "border-border/70 bg-surface-inset/45",
      )}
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
          <div
            key={`empty-${columnStatus}`}
            className="flex flex-col items-center gap-1.5 px-3 pt-6 pb-4 text-center"
          >
            <InboxIcon className="size-5 text-muted-foreground/70" />
            <p className="text-xs font-medium text-foreground-secondary">
              {t(emptyCopy.titleKey)}
            </p>
            <p className="text-[11px] text-muted-foreground/70">
              {t(emptyCopy.descriptionKey)}
            </p>
          </div>
        ) : readOnly ? (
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
        ) : (
          columnTasks.map((task, index) => (
            <SortableSprintKanbanCard
              key={task.id}
              projectId={projectId}
              task={task}
              index={index}
              columnStatus={columnStatus}
              epicName={epicNameByPbiId.get(task.pbi.id) ?? null}
              isSelected={selectedTaskId === task.id}
              onSelect={onSelectTask}
            />
          ))
        )}
      </div>
    </div>
  );
};

export type MoveSprintTaskPayload = {
  taskId: string;
  status: TaskStatus;
  moveBelowTaskId: string | null;
};

type SprintKanbanBoardProps = {
  projectId: string;
  tasks: TaskResponse[];
  epicNameByPbiId: Map<string, string>;
  selectedTaskId: string | null;
  readOnly?: boolean;
  onSelectTask: (taskId: string) => void;
  onMoveTask: (payload: MoveSprintTaskPayload) => Promise<void>;
};

export const SprintKanbanBoard = ({
  projectId,
  tasks,
  epicNameByPbiId,
  selectedTaskId,
  readOnly = false,
  onSelectTask,
  onMoveTask,
}: SprintKanbanBoardProps) => {
  const [liveColumns, setLiveColumns] = useState<ColumnMap | null>(null);
  const liveColumnsRef = useRef<ColumnMap | null>(null);
  const initialPositionRef = useRef<{
    taskId: string;
    status: TaskStatus;
    index: number;
  } | null>(null);
  const [activeTask, setActiveTask] = useState<TaskResponse | null>(null);
  const lastDragEndAtRef = useRef(0);

  const sensors = [
    PointerSensor.configure({
      activationConstraints: [
        new PointerActivationConstraints.Distance({ value: 6 }),
      ],
    }),
    KeyboardSensor,
  ];

  const handleSelectTask = (taskId: string) => {
    if (Date.now() - lastDragEndAtRef.current < 200) {
      return;
    }
    onSelectTask(taskId);
  };

  const columns = liveColumns ?? groupTasksByStatus(tasks);

  if (readOnly) {
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {TASK_STATUS_OPTIONS.map((columnStatus) => (
          <KanbanColumn
            key={columnStatus}
            projectId={projectId}
            columnStatus={columnStatus}
            columnTasks={columns[columnStatus]}
            epicNameByPbiId={epicNameByPbiId}
            selectedTaskId={selectedTaskId}
            readOnly
            onSelectTask={onSelectTask}
          />
        ))}
      </div>
    );
  }

  return (
    <DragDropProvider
      sensors={sensors}
      onDragStart={(event) => {
        const sourceId = event.operation.source?.id;
        if (!sourceId) return;
        const taskId = String(sourceId);
        const snapshot = groupTasksByStatus(tasks);
        const location = findTaskLocation(snapshot, taskId);
        if (!location) return;

        initialPositionRef.current = {
          taskId,
          status: location.status,
          index: location.index,
        };
        liveColumnsRef.current = snapshot;
        setLiveColumns(snapshot);
        setActiveTask(snapshot[location.status][location.index] ?? null);
      }}
      onDragOver={(event) => {
        const source = event.operation.source;
        const target = event.operation.target;
        const current = liveColumnsRef.current;
        if (!source || !target || !current) return;

        const sourceId = String(source.id);
        const targetId = String(target.id);
        if (sourceId === targetId) return;

        const sourceLoc = findTaskLocation(current, sourceId);
        if (!sourceLoc) return;

        let targetStatus: TaskStatus;
        let targetIndex: number;

        if (target.type === "column" || isTaskStatus(target.id)) {
          if (!isTaskStatus(target.id)) return;
          targetStatus = target.id;
          targetIndex = current[targetStatus].length;
        } else {
          const targetLoc = findTaskLocation(current, targetId);
          if (!targetLoc) return;
          targetStatus = targetLoc.status;
          targetIndex = targetLoc.index;
        }

        if (
          sourceLoc.status === targetStatus &&
          sourceLoc.index === targetIndex
        ) {
          return;
        }

        const next: ColumnMap = {
          TODO: current.TODO.filter((item) => item.id !== sourceId),
          INPROGRESS: current.INPROGRESS.filter((item) => item.id !== sourceId),
          INREVIEW: current.INREVIEW.filter((item) => item.id !== sourceId),
          DONE: current.DONE.filter((item) => item.id !== sourceId),
        };

        const moved = current[sourceLoc.status][sourceLoc.index];
        if (!moved) return;

        const updatedMoved: TaskResponse =
          sourceLoc.status === targetStatus
            ? moved
            : { ...moved, status: targetStatus };

        const clampedIndex = Math.max(
          0,
          Math.min(targetIndex, next[targetStatus].length),
        );
        next[targetStatus].splice(clampedIndex, 0, updatedMoved);

        event.preventDefault();
        liveColumnsRef.current = next;
        setLiveColumns(next);
      }}
      onDragEnd={async (event) => {
        lastDragEndAtRef.current = Date.now();
        setActiveTask(null);
        const initial = initialPositionRef.current;
        const finalColumns = liveColumnsRef.current;
        initialPositionRef.current = null;

        if (event.canceled || !initial || !finalColumns) {
          liveColumnsRef.current = null;
          setLiveColumns(null);
          return;
        }

        const finalLoc = findTaskLocation(finalColumns, initial.taskId);
        if (!finalLoc) {
          liveColumnsRef.current = null;
          setLiveColumns(null);
          return;
        }

        if (
          finalLoc.status === initial.status &&
          finalLoc.index === initial.index
        ) {
          liveColumnsRef.current = null;
          setLiveColumns(null);
          return;
        }

        const targetList = finalColumns[finalLoc.status];
        const moveBelowTaskId =
          finalLoc.index === 0 ? null : (targetList[finalLoc.index - 1]?.id ?? null);

        try {
          await onMoveTask({
            taskId: initial.taskId,
            status: finalLoc.status,
            moveBelowTaskId:
              moveBelowTaskId === initial.taskId ? null : moveBelowTaskId,
          });
        } finally {
          liveColumnsRef.current = null;
          setLiveColumns(null);
        }
      }}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {TASK_STATUS_OPTIONS.map((columnStatus) => (
          <KanbanColumn
            key={columnStatus}
            projectId={projectId}
            columnStatus={columnStatus}
            columnTasks={columns[columnStatus]}
            epicNameByPbiId={epicNameByPbiId}
            selectedTaskId={selectedTaskId}
            onSelectTask={handleSelectTask}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <SprintKanbanCard
            projectId={projectId}
            task={activeTask}
            epicName={epicNameByPbiId.get(activeTask.pbi.id) ?? null}
            onSelect={() => {}}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DragDropProvider>
  );
};
