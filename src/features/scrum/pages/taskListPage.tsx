import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckSquareIcon, PlusIcon } from "lucide-react";
import { useParams } from "react-router-dom";
import {
  ApiErrorState,
  EmptySearchState,
  InfiniteScrollSentinel,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { ApiError } from "@/shared/types/error";
import { CreateTaskDialog } from "../components/task/CreateTaskDialog";
import { TaskFilterBar } from "../components/task/TaskFilterBar";
import { TaskListRow } from "../components/task/TaskListRow";
import {
  PBI_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  TASK_WORK_TYPE_OPTIONS,
} from "../components/task/TaskMetadataBadges";
import { useInfiniteProjectTasks, useProjectDetail } from "../hooks";
import {
  TASK_KIND_FILTER,
  type TaskKindFilter,
  type TaskQuery,
} from "../types";

const TASK_KIND_OPTIONS: readonly TaskKindFilter[] =
  Object.values(TASK_KIND_FILTER);

export const TaskListPage = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();

  const { getParam, getEnumParam, setParams } = useUrlFilters();

  const kind = getEnumParam("kind", TASK_KIND_OPTIONS) ?? TASK_KIND_FILTER.ALL;
  const workType = getEnumParam("workType", TASK_WORK_TYPE_OPTIONS);
  const status = getEnumParam("status", TASK_STATUS_OPTIONS);
  const priority = getEnumParam("priority", PBI_PRIORITY_OPTIONS);
  const debouncedSearch = getParam("search") ?? "";
  const [searchInput, setSearchInput] = useState(debouncedSearch);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = setTimeout(() => {
      setParams({ search: value.trim() || undefined });
    }, 500);
  };

  const query: TaskQuery = {
    ...(kind === TASK_KIND_FILTER.DEBT
      ? { isDebt: true }
      : kind === TASK_KIND_FILTER.TASK
        ? { isDebt: false }
        : {}),
    ...(workType ? { workType } : {}),
    ...(status ? { status } : {}),
    ...(priority ? { priority } : {}),
    ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
  };

  const hasActiveFilters =
    kind !== TASK_KIND_FILTER.ALL ||
    Boolean(workType) ||
    Boolean(status) ||
    Boolean(priority) ||
    Boolean(debouncedSearch.trim());

  const { data: project } = useProjectDetail(id);
  const {
    data: taskPages,
    isLoading,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteProjectTasks(id, query);

  const tasks = useMemo(() => {
    const seen = new Set<string>();
    const items = [];
    for (const page of taskPages?.pages ?? []) {
      for (const task of page.items) {
        if (!seen.has(task.id)) {
          seen.add(task.id);
          items.push(task);
        }
      }
    }
    return items;
  }, [taskPages]);

  const totalCount =
    taskPages?.pages[0]?.pagination?.total ?? tasks.length;

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const clearFilters = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    setSearchInput("");
    setParams({
      kind: undefined,
      workType: undefined,
      status: undefined,
      priority: undefined,
      search: undefined,
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {t("task.list.title")}
            </h1>
            {!isLoading && (
              <span className="rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
                {totalCount}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {t("task.list.subtitle")}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={!project}
          onClick={() => setIsCreateOpen(true)}
          className="h-auto gap-1.5 rounded-full border-border bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground disabled:opacity-40"
        >
          <PlusIcon className="size-3.5" />
          {t("common.new")}
        </Button>
      </div>

      <TaskFilterBar
        kind={kind}
        workType={workType}
        status={status}
        priority={priority}
        search={searchInput}
        onKindChange={(next) =>
          setParams({
            kind: next === TASK_KIND_FILTER.ALL ? undefined : next,
          })
        }
        onWorkTypeChange={(next) => setParams({ workType: next })}
        onStatusChange={(next) => setParams({ status: next })}
        onPriorityChange={(next) => setParams({ priority: next })}
        onSearchChange={handleSearchChange}
        onClearAll={clearFilters}
      />

      {isLoading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton
              key={idx}
              className="h-16 w-full rounded-xl bg-white/[0.05]"
            />
          ))}
        </div>
      ) : isError ? (
        <ApiErrorState
          title={t("task.list.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      ) : tasks.length === 0 && hasActiveFilters ? (
        <EmptySearchState
          title={t("task.list.emptyFilteredTitle")}
          query={debouncedSearch}
          description={t("task.list.emptyFilteredDescription")}
          clearLabel={t("task.list.clearFilters")}
          onClear={clearFilters}
        />
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-surface px-6 py-14 text-center">
          <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface-elevated text-muted-foreground">
            <CheckSquareIcon className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {t("task.list.emptyTitle")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("task.list.emptyDescription")}
            </p>
          </div>
          {project && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateOpen(true)}
              className="mt-1 h-auto gap-1.5 rounded-full border-border bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground"
            >
              <PlusIcon className="size-3.5" />
              {t("common.new")}
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskListRow key={task.id} projectId={id ?? ""} task={task} />
          ))}
          <InfiniteScrollSentinel
            hasNextPage={Boolean(hasNextPage)}
            isFetchingNextPage={isFetchingNextPage}
            isFetchNextPageError={isFetchNextPageError}
            onLoadMore={() => {
              void fetchNextPage();
            }}
            onRetry={() => {
              void fetchNextPage();
            }}
            loadingLabel={t("common.loadingMore")}
            retryLabel={t("common.retry")}
          />
        </div>
      )}

      {project && (
        <CreateTaskDialog
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          project={project}
        />
      )}
    </div>
  );
};
