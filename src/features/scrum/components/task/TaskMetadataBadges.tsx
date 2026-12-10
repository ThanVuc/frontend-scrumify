import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  TASK_STATUS,
  TASK_WORK_TYPE,
  type TaskStatus,
  type TaskWorkType,
} from "../../types";
import {
  PBI_PRIORITY_OPTIONS,
  PbiPriorityBadge,
  PbiStatusBadge,
  PbiStatusIcon,
  normalizePbiPriority,
  normalizePbiStatus,
} from "../pbi/PbiMetadataBadges";

export const TASK_STATUS_OPTIONS: readonly TaskStatus[] =
  Object.values(TASK_STATUS);

export const TASK_WORK_TYPE_OPTIONS: readonly TaskWorkType[] =
  Object.values(TASK_WORK_TYPE);

export const normalizeTaskWorkType = (value?: string): TaskWorkType => {
  const upper = value?.trim().toUpperCase();
  if (upper === TASK_WORK_TYPE.BUG_FIX) return TASK_WORK_TYPE.BUG_FIX;
  if (upper === TASK_WORK_TYPE.TESTING) return TASK_WORK_TYPE.TESTING;
  if (upper === TASK_WORK_TYPE.DESIGN) return TASK_WORK_TYPE.DESIGN;
  if (upper === TASK_WORK_TYPE.RESEARCH) return TASK_WORK_TYPE.RESEARCH;
  if (upper === TASK_WORK_TYPE.DOCUMENTATION) {
    return TASK_WORK_TYPE.DOCUMENTATION;
  }
  if (upper === TASK_WORK_TYPE.DEVOPS) return TASK_WORK_TYPE.DEVOPS;
  if (upper === TASK_WORK_TYPE.OTHER) return TASK_WORK_TYPE.OTHER;
  return TASK_WORK_TYPE.DEVELOPMENT;
};

const WORK_TYPE_STYLE_MAP = {
  DEVELOPMENT: "border-indigo-500/30 bg-indigo-500/10 text-info",
  BUG_FIX: "border-rose-500/30 bg-rose-500/10 text-rose-400",
  TESTING: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  DESIGN: "border-violet-500/30 bg-violet-500/10 text-violet-400",
  RESEARCH: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  DOCUMENTATION: "border-sky-500/30 bg-sky-500/10 text-sky-400",
  DEVOPS: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
  OTHER: "border-border bg-white/[0.04] text-muted-foreground",
} as const satisfies Record<TaskWorkType, string>;

export {
  PBI_PRIORITY_OPTIONS,
  PbiPriorityBadge,
  PbiStatusBadge as TaskStatusBadge,
  PbiStatusIcon as TaskStatusIcon,
  normalizePbiPriority,
  normalizePbiStatus as normalizeTaskStatus,
};

type TaskCodeBadgeProps = {
  code: string;
  isDebt?: boolean;
  className?: string;
};

export const TaskCodeBadge = ({
  code,
  isDebt = false,
  className,
}: TaskCodeBadgeProps) => {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium",
        isDebt
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-border bg-surface-elevated text-foreground-secondary",
        className,
      )}
    >
      {code}
    </span>
  );
};

export const TaskWorkTypeBadge = ({
  workType,
  className,
}: {
  workType?: string;
  className?: string;
}) => {
  const { t } = useTranslation();
  const normalized = normalizeTaskWorkType(workType);

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap",
        WORK_TYPE_STYLE_MAP[normalized],
        className,
      )}
    >
      {t(`task.workType.${normalized}`)}
    </span>
  );
};
