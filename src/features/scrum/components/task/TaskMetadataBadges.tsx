import { cn } from "@/lib/utils";
import { TASK_STATUS, type TaskStatus } from "../../types";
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
