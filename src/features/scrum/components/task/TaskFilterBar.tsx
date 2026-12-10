import { useTranslation } from "react-i18next";
import {
  ChevronDownIcon,
  FlagIcon,
  LayersIcon,
  SearchIcon,
  TagIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  TASK_KIND_FILTER,
  type PbiPriority,
  type TaskKindFilter,
  type TaskStatus,
  type TaskWorkType,
} from "../../types";
import {
  PBI_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  TASK_WORK_TYPE_OPTIONS,
  TaskStatusIcon,
} from "./TaskMetadataBadges";

type TaskFilterBarProps = {
  kind: TaskKindFilter;
  workType: TaskWorkType | undefined;
  status: TaskStatus | undefined;
  priority: PbiPriority | undefined;
  search: string;
  onKindChange: (kind: TaskKindFilter) => void;
  onWorkTypeChange: (workType: TaskWorkType | undefined) => void;
  onStatusChange: (status: TaskStatus | undefined) => void;
  onPriorityChange: (priority: PbiPriority | undefined) => void;
  onSearchChange: (search: string) => void;
  onClearAll: () => void;
};

export const TaskFilterBar = ({
  kind,
  workType,
  status,
  priority,
  search,
  onKindChange,
  onWorkTypeChange,
  onStatusChange,
  onPriorityChange,
  onSearchChange,
  onClearAll,
}: TaskFilterBarProps) => {
  const { t } = useTranslation();

  const hasFilters =
    kind !== TASK_KIND_FILTER.ALL ||
    Boolean(workType) ||
    Boolean(status) ||
    Boolean(priority) ||
    Boolean(search.trim());

  const kindOptions: readonly {
    value: TaskKindFilter;
    labelKey:
      | "task.filters.all"
      | "task.filters.debt"
      | "task.filters.task";
    hasDot?: boolean;
  }[] = [
    { value: TASK_KIND_FILTER.ALL, labelKey: "task.filters.all" },
    {
      value: TASK_KIND_FILTER.DEBT,
      labelKey: "task.filters.debt",
      hasDot: true,
    },
    { value: TASK_KIND_FILTER.TASK, labelKey: "task.filters.task" },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center rounded-lg border border-border bg-surface p-0.5">
          {kindOptions.map((option) => {
            const isActive = kind === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onKindChange(option.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-surface-elevated text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.hasDot && (
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-destructive"
                  />
                )}
                <span>{t(option.labelKey)}</span>
              </button>
            );
          })}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-foreground"
              />
            }
          >
            {status ? (
              <TaskStatusIcon status={status} />
            ) : (
              <LayersIcon className="size-3.5 text-muted-foreground" />
            )}
            <span>
              {status ? t(`pbi.status.${status}`) : t("task.filters.status")}
            </span>
            <ChevronDownIcon className="size-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-44 rounded-xl border border-border bg-popover p-1 shadow-xl"
          >
            <DropdownMenuItem
              onClick={() => onStatusChange(undefined)}
              className="rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground focus:bg-white/[0.06] focus:text-foreground"
            >
              {t("task.filters.allStatuses")}
            </DropdownMenuItem>
            {TASK_STATUS_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option}
                onClick={() => onStatusChange(option)}
                className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
              >
                <TaskStatusIcon status={option} />
                <span>{t(`pbi.status.${option}`)}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-foreground"
              />
            }
          >
            <TagIcon className="size-3.5 text-muted-foreground" />
            <span>
              {workType
                ? t(`task.workType.${workType}`)
                : t("task.filters.workType")}
            </span>
            <ChevronDownIcon className="size-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-44 rounded-xl border border-border bg-popover p-1 shadow-xl"
          >
            <DropdownMenuItem
              onClick={() => onWorkTypeChange(undefined)}
              className="rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground focus:bg-white/[0.06] focus:text-foreground"
            >
              {t("task.filters.allWorkTypes")}
            </DropdownMenuItem>
            {TASK_WORK_TYPE_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option}
                onClick={() => onWorkTypeChange(option)}
                className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
              >
                {t(`task.workType.${option}`)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-foreground"
              />
            }
          >
            <FlagIcon className="size-3.5 text-muted-foreground" />
            <span>
              {priority
                ? t(`pbi.priority.${priority}`)
                : t("task.filters.priority")}
            </span>
            <ChevronDownIcon className="size-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-40 rounded-xl border border-border bg-popover p-1 shadow-xl"
          >
            <DropdownMenuItem
              onClick={() => onPriorityChange(undefined)}
              className="rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground focus:bg-white/[0.06] focus:text-foreground"
            >
              {t("task.filters.allPriorities")}
            </DropdownMenuItem>
            {PBI_PRIORITY_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option}
                onClick={() => onPriorityChange(option)}
                className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
              >
                {t(`pbi.priority.${option}`)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onClearAll}
            className="gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-3" />
            {t("task.list.clearFilters")}
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 focus-within:border-foreground/20">
        <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t("task.list.searchPlaceholder")}
          aria-label={t("task.list.searchPlaceholder")}
          className="w-44 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-56"
        />
      </div>
    </div>
  );
};
