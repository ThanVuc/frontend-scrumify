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
import type { PbiResponse, PbiStatus } from "../../../types";
import {
  PBI_STATUS_OPTIONS,
  PbiStatusIcon,
  normalizePbiStatus,
} from "../../pbi/PbiMetadataBadges";
import {
  DraggableSprintPbiKanbanCard,
  SprintPbiKanbanCard,
} from "./SprintPbiKanbanCard";

const PBI_COLUMN_EMPTY_STATE_KEYS = {
  TODO: {
    titleKey: "sprint.board.pbiEmptyByStatus.TODO.title",
    descriptionKey: "sprint.board.pbiEmptyByStatus.TODO.description",
  },
  INPROGRESS: {
    titleKey: "sprint.board.pbiEmptyByStatus.INPROGRESS.title",
    descriptionKey: "sprint.board.pbiEmptyByStatus.INPROGRESS.description",
  },
  INREVIEW: {
    titleKey: "sprint.board.pbiEmptyByStatus.INREVIEW.title",
    descriptionKey: "sprint.board.pbiEmptyByStatus.INREVIEW.description",
  },
  DONE: {
    titleKey: "sprint.board.pbiEmptyByStatus.DONE.title",
    descriptionKey: "sprint.board.pbiEmptyByStatus.DONE.description",
  },
} as const satisfies Record<
  PbiStatus,
  { titleKey: string; descriptionKey: string }
>;

type PbiColumnMap = Record<PbiStatus, PbiResponse[]>;

const groupPbisByStatus = (pbis: PbiResponse[]): PbiColumnMap => {
  const grouped: PbiColumnMap = {
    TODO: [],
    INPROGRESS: [],
    INREVIEW: [],
    DONE: [],
  };

  for (const pbi of pbis) {
    grouped[normalizePbiStatus(pbi.status)].push(pbi);
  }

  return grouped;
};

const findPbiLocation = (
  columns: PbiColumnMap,
  pbiId: string,
): { status: PbiStatus; index: number } | null => {
  for (const status of PBI_STATUS_OPTIONS) {
    const index = columns[status].findIndex((item) => item.id === pbiId);
    if (index !== -1) {
      return { status, index };
    }
  }
  return null;
};

const isPbiStatus = (value: unknown): value is PbiStatus =>
  typeof value === "string" &&
  PBI_STATUS_OPTIONS.includes(value as PbiStatus);

type KanbanPbiColumnProps = {
  projectId: string;
  columnStatus: PbiStatus;
  columnPbis: PbiResponse[];
  taskStatsByPbiId: Map<string, { total: number; done: number }>;
  selectedPbiId: string | null;
  readOnly?: boolean;
  onSelectPbi: (pbiId: string) => void;
};

const KanbanPbiColumn = ({
  projectId,
  columnStatus,
  columnPbis,
  taskStatsByPbiId,
  selectedPbiId,
  readOnly = false,
  onSelectPbi,
}: KanbanPbiColumnProps) => {
  const { t } = useTranslation();
  const { ref, isDropTarget } = useDroppable({
    id: columnStatus,
    type: "pbi-column",
    accept: "pbi-item",
    collisionPriority: 1,
    disabled: readOnly,
  });

  const emptyCopy = PBI_COLUMN_EMPTY_STATE_KEYS[columnStatus];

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
        <PbiStatusIcon status={columnStatus} className="shrink-0" />
        <span className="truncate text-xs font-medium text-foreground">
          {t(`pbi.status.${columnStatus}`)}
        </span>
        <span className="rounded bg-surface-elevated/60 px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums text-muted-foreground/80">
          {columnPbis.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        {columnPbis.length === 0 ? (
          <div
            key={`empty-pbi-${columnStatus}`}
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
          columnPbis.map((pbi) => (
            <SprintPbiKanbanCard
              key={pbi.id}
              projectId={projectId}
              pbi={pbi}
              taskStats={taskStatsByPbiId.get(pbi.id)}
              isSelected={selectedPbiId === pbi.id}
              onSelect={onSelectPbi}
            />
          ))
        ) : (
          columnPbis.map((pbi) => (
            <DraggableSprintPbiKanbanCard
              key={pbi.id}
              projectId={projectId}
              pbi={pbi}
              taskStats={taskStatsByPbiId.get(pbi.id)}
              isSelected={selectedPbiId === pbi.id}
              onSelect={onSelectPbi}
            />
          ))
        )}
      </div>
    </div>
  );
};

export type MoveSprintPbiPayload = {
  pbiId: string;
  status: PbiStatus;
};

type SprintPbiKanbanBoardProps = {
  projectId: string;
  pbis: PbiResponse[];
  taskStatsByPbiId: Map<string, { total: number; done: number }>;
  selectedPbiId: string | null;
  readOnly?: boolean;
  onSelectPbi: (pbiId: string) => void;
  onMovePbi: (payload: MoveSprintPbiPayload) => Promise<void>;
};

export const SprintPbiKanbanBoard = ({
  projectId,
  pbis,
  taskStatsByPbiId,
  selectedPbiId,
  readOnly = false,
  onSelectPbi,
  onMovePbi,
}: SprintPbiKanbanBoardProps) => {
  const [liveColumns, setLiveColumns] = useState<PbiColumnMap | null>(null);
  const liveColumnsRef = useRef<PbiColumnMap | null>(null);
  const initialStatusRef = useRef<{
    pbiId: string;
    status: PbiStatus;
  } | null>(null);
  const [activePbi, setActivePbi] = useState<PbiResponse | null>(null);
  const lastDragEndAtRef = useRef(0);

  const sensors = [
    PointerSensor.configure({
      activationConstraints: [
        new PointerActivationConstraints.Distance({ value: 6 }),
      ],
    }),
    KeyboardSensor,
  ];

  const handleSelectPbi = (pbiId: string) => {
    if (Date.now() - lastDragEndAtRef.current < 200) {
      return;
    }
    onSelectPbi(pbiId);
  };

  const columns = liveColumns ?? groupPbisByStatus(pbis);

  if (readOnly) {
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {PBI_STATUS_OPTIONS.map((columnStatus) => (
          <KanbanPbiColumn
            key={columnStatus}
            projectId={projectId}
            columnStatus={columnStatus}
            columnPbis={columns[columnStatus]}
            taskStatsByPbiId={taskStatsByPbiId}
            selectedPbiId={selectedPbiId}
            readOnly
            onSelectPbi={onSelectPbi}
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
        const pbiId = String(sourceId);
        const snapshot = groupPbisByStatus(pbis);
        const location = findPbiLocation(snapshot, pbiId);
        if (!location) return;

        initialStatusRef.current = {
          pbiId,
          status: location.status,
        };
        liveColumnsRef.current = snapshot;
        setLiveColumns(snapshot);
        setActivePbi(snapshot[location.status][location.index] ?? null);
      }}
      onDragOver={(event) => {
        const source = event.operation.source;
        const target = event.operation.target;
        const current = liveColumnsRef.current;
        if (!source || !target || !current) return;

        const sourceId = String(source.id);
        const sourceLoc = findPbiLocation(current, sourceId);
        if (!sourceLoc) return;

        if (!isPbiStatus(target.id)) return;
        const targetStatus = target.id;

        // PBI mode only supports moving across columns (to the top), not reordering within a column.
        if (sourceLoc.status === targetStatus) {
          return;
        }

        const moved = current[sourceLoc.status][sourceLoc.index];
        if (!moved) return;

        const next: PbiColumnMap = {
          TODO: current.TODO.filter((item) => item.id !== sourceId),
          INPROGRESS: current.INPROGRESS.filter((item) => item.id !== sourceId),
          INREVIEW: current.INREVIEW.filter((item) => item.id !== sourceId),
          DONE: current.DONE.filter((item) => item.id !== sourceId),
        };

        next[targetStatus].unshift({ ...moved, status: targetStatus });

        event.preventDefault();
        liveColumnsRef.current = next;
        setLiveColumns(next);
      }}
      onDragEnd={async (event) => {
        lastDragEndAtRef.current = Date.now();
        setActivePbi(null);
        const initial = initialStatusRef.current;
        const finalColumns = liveColumnsRef.current;
        initialStatusRef.current = null;

        if (event.canceled || !initial || !finalColumns) {
          liveColumnsRef.current = null;
          setLiveColumns(null);
          return;
        }

        const finalLoc = findPbiLocation(finalColumns, initial.pbiId);
        if (!finalLoc || finalLoc.status === initial.status) {
          liveColumnsRef.current = null;
          setLiveColumns(null);
          return;
        }

        try {
          await onMovePbi({
            pbiId: initial.pbiId,
            status: finalLoc.status,
          });
        } finally {
          liveColumnsRef.current = null;
          setLiveColumns(null);
        }
      }}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {PBI_STATUS_OPTIONS.map((columnStatus) => (
          <KanbanPbiColumn
            key={columnStatus}
            projectId={projectId}
            columnStatus={columnStatus}
            columnPbis={columns[columnStatus]}
            taskStatsByPbiId={taskStatsByPbiId}
            selectedPbiId={selectedPbiId}
            onSelectPbi={handleSelectPbi}
          />
        ))}
      </div>

      <DragOverlay>
        {activePbi ? (
          <SprintPbiKanbanCard
            projectId={projectId}
            pbi={activePbi}
            taskStats={taskStatsByPbiId.get(activePbi.id)}
            onSelect={() => {}}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DragDropProvider>
  );
};
