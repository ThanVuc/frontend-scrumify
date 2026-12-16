import { useTranslation } from "react-i18next";
import { ArrowRightIcon, LayersIcon, UserXIcon } from "lucide-react";
import { Link } from "react-router-dom";
import type { TaskResponse } from "../../types";
import {
  PbiPriorityBadge,
  TaskCodeBadge,
  TaskStatusBadge,
  TaskStatusIcon,
  TaskWorkTypeBadge,
} from "./TaskMetadataBadges";

const formatShortDate = (value: string, locale: string): string => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(parsed);
};

type TaskListRowProps = {
  projectId: string;
  task: TaskResponse;
};

export const TaskListRow = ({ projectId, task }: TaskListRowProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";

  return (
    <Link
      to={`/projects/${projectId}/tasks/${task.id}`}
      className="group flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 transition-colors hover:border-foreground/20 hover:bg-surface-elevated"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="w-20 shrink-0">
            <TaskCodeBadge code={task.code} isDebt={task.isDebt} />
          </div>
          <div className="w-28 shrink-0">
            <TaskWorkTypeBadge workType={task.workType} />
          </div>
        </div>
        <TaskStatusIcon status={task.status} className="shrink-0" />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground group-hover:text-info">
            {task.title}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <LayersIcon className="size-3 shrink-0" />
            <span className="shrink-0 font-mono text-[11px]">
              {task.pbi.code}
            </span>
            <span className="truncate">{task.pbi.name}</span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <TaskStatusBadge status={task.status} />
        <PbiPriorityBadge priority={task.priority} />

        <div className="flex w-28 items-center gap-1.5 text-xs">
          {task.assignee?.name ? (
            <>
              <span
                aria-hidden="true"
                className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated text-[10px] font-semibold text-foreground"
              >
                {task.assignee.name[0]?.toUpperCase() ?? "?"}
              </span>
              <span className="truncate text-foreground-secondary">
                {task.assignee.name}
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1 italic text-muted-foreground">
              <UserXIcon className="size-3 shrink-0" />
              <span>{t("task.fields.unassigned")}</span>
            </span>
          )}
        </div>

        <span className="w-14 text-right font-mono text-[11px] text-foreground-subtle">
          {formatShortDate(task.createdAt, locale)}
        </span>

        <ArrowRightIcon className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
    </Link>
  );
};
