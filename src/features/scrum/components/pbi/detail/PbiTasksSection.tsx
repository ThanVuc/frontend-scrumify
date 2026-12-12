import { useTranslation } from "react-i18next";
import { ArrowUpRightIcon, PlusIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import type { PbiTaskItem } from "../../../types";
import { TaskCodeBadge, TaskWorkTypeBadge } from "../../task/TaskMetadataBadges";
import { PbiStatusBadge, PbiStatusIcon } from "../PbiMetadataBadges";

type PbiTasksSectionProps = {
  projectId: string;
  tasks: PbiTaskItem[];
  isLocked?: boolean;
  onAddTask: () => void;
  onSelectTask: (taskId: string) => void;
};

export const PbiTasksSection = ({
  projectId,
  tasks,
  isLocked = false,
  onAddTask,
  onSelectTask,
}: PbiTasksSectionProps) => {
  const { t } = useTranslation();

  return (
    <section className="space-y-3 border-t border-border pt-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {t("pbi.detail.tasksTitle")}
          </h2>
          <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-muted-foreground">
            {tasks.length}
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLocked}
          onClick={onAddTask}
          className="h-auto gap-1.5 rounded-full border-border bg-white/[0.04] px-3 py-1 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
        >
          <PlusIcon className="size-3.5" />
          {t("pbi.detail.addTask")}
        </Button>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center text-xs text-muted-foreground">
          {t("pbi.detail.noTasks")}
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {tasks.map((task) => (
            <div
              key={task.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectTask(task.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectTask(task.id);
                }
              }}
              className="group flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {task.code && (
                  <TaskCodeBadge code={task.code} isDebt={task.isDebt} />
                )}
                {task.workType && <TaskWorkTypeBadge workType={task.workType} />}
                <PbiStatusIcon status={task.status} className="shrink-0" />
                <span className="truncate text-sm text-foreground">
                  {task.title}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <PbiStatusBadge status={task.status} />
                {task.assignee?.name && (
                  <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-foreground-secondary">
                    {task.assignee.name}
                  </span>
                )}
                <Link
                  to={`/projects/${projectId}/tasks/${task.id}`}
                  onClick={(event) => event.stopPropagation()}
                  title={t("sprint.board.openFullTask")}
                  aria-label={t("sprint.board.openFullTask")}
                  className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-white/[0.08] hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <ArrowUpRightIcon className="size-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
