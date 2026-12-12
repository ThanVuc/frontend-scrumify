import { useTranslation } from "react-i18next";
import { CheckIcon, ClipboardCheckIcon } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ApiErrorState } from "@/components/common";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { ApiError } from "@/shared/types/error";
import {
  useProjectActionItems,
  useUpdateActionItemStatus,
} from "../hooks";
import {
  ACTION_ITEM_FILTER,
  ACTION_ITEM_STATUS,
  type ActionItemFilter,
  type ActionItemStatus,
} from "../types";

const FILTER_OPTIONS: readonly ActionItemFilter[] = [
  ACTION_ITEM_FILTER.ALL,
  ACTION_ITEM_FILTER.OPEN,
  ACTION_ITEM_FILTER.DONE,
];

const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

export const RetrospectiveActionItemsPage = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const projectId = id ?? "";

  const { getEnumParam, setParams } = useUrlFilters();
  const statusFilter =
    getEnumParam("status", FILTER_OPTIONS) ?? ACTION_ITEM_FILTER.ALL;

  const { data, isLoading, isError, error, refetch } = useProjectActionItems(
    projectId,
    statusFilter,
  );
  const updateStatusMutation = useUpdateActionItemStatus(projectId);

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleToggleStatus = async (
    actionItemId: string,
    currentStatus: string,
  ) => {
    const nextStatus: ActionItemStatus =
      currentStatus === ACTION_ITEM_STATUS.DONE
        ? ACTION_ITEM_STATUS.OPEN
        : ACTION_ITEM_STATUS.DONE;
    try {
      await updateStatusMutation.mutateAsync({
        actionItemId,
        data: { status: nextStatus },
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("retrospective.actionItemsPage.toggleError");
      toast.add({
        title: t("retrospective.actionItemsPage.toggleErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  const counts = data?.counts ?? { all: 0, open: 0, done: 0 };
  const groups = data?.groups ?? [];

  const getFilterCount = (filter: ActionItemFilter): number => {
    if (filter === ACTION_ITEM_FILTER.OPEN) return counts.open;
    if (filter === ACTION_ITEM_FILTER.DONE) return counts.done;
    return counts.all;
  };

  const getCountTone = (filter: ActionItemFilter): string => {
    if (filter === ACTION_ITEM_FILTER.OPEN) return "text-sky-400";
    if (filter === ACTION_ITEM_FILTER.DONE) return "text-emerald-400";
    return "text-muted-foreground";
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-foreground">
            {t("retrospective.actionItemsPage.title")}
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {t("retrospective.actionItemsPage.subtitle")}
          </p>
        </div>

        <div className="inline-flex self-start rounded-xl border border-border bg-surface-inset p-1 sm:self-auto">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() =>
                setParams({
                  status:
                    option === ACTION_ITEM_FILTER.ALL ? undefined : option,
                })
              }
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                statusFilter === option
                  ? "bg-surface-elevated text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{t(`retrospective.actionItemsPage.filters.${option}`)}</span>
              <span
                className={cn(
                  "rounded-full bg-surface px-1.5 py-0.5 font-mono text-[10px]",
                  getCountTone(option),
                )}
              >
                {getFilterCount(option)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-32 rounded-2xl bg-white/[0.06]" />
          ))}
        </div>
      )}

      {isError && (
        <ApiErrorState
          title={t("retrospective.actionItemsPage.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && groups.length === 0 && (
        <Card className="rounded-2xl border border-dashed border-border bg-surface py-0 shadow-none ring-0">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-white/[0.04]">
              <ClipboardCheckIcon className="size-5 text-info" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-foreground">
                {t("retrospective.actionItemsPage.emptyTitle")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("retrospective.actionItemsPage.emptyDescription")}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && groups.length > 0 && (
        <div className="space-y-3">
          {groups.map((group) => (
            <div
              key={group.improvementItemId}
              className="overflow-hidden rounded-2xl border border-border bg-surface"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-inset/60 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="size-2 shrink-0 rounded-full bg-amber-400" />
                  <span className="truncate text-[13px] font-semibold text-foreground">
                    {group.improvementContent}
                  </span>
                </div>
                <Link
                  to={`/projects/${projectId}/sprints/${group.sprintId}/retrospective`}
                  className="inline-flex shrink-0 items-center rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 font-mono text-[11px] text-foreground-secondary transition-colors hover:border-foreground/25 hover:text-foreground"
                >
                  {group.sprintName}
                </Link>
              </div>

              <div className="divide-y divide-border">
                {group.actionItems.map((item) => {
                  const isDone = item.status === ACTION_ITEM_STATUS.DONE;

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "grid grid-cols-[24px_1fr] items-center gap-3 pr-4 pl-6 py-3 transition-colors hover:bg-surface-elevated/70 sm:grid-cols-[24px_1fr_140px_110px] sm:pl-9",
                        isDone && "opacity-75",
                      )}
                    >
                      <button
                        type="button"
                        disabled={updateStatusMutation.isPending}
                        onClick={() =>
                          void handleToggleStatus(item.id, item.status)
                        }
                        aria-label={t(
                          "retrospective.actionItemsPage.toggleAria",
                          { title: item.title },
                        )}
                        className={cn(
                          "flex size-5 items-center justify-center rounded-md border transition-colors disabled:opacity-50",
                          isDone
                            ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-400"
                            : "border-border text-transparent hover:border-accent hover:text-info/60",
                        )}
                      >
                        <CheckIcon className="size-3.5" />
                      </button>

                      <div className="min-w-0">
                        <div
                          className={cn(
                            "truncate text-[13px] font-medium",
                            isDone
                              ? "text-muted-foreground line-through"
                              : "text-foreground",
                          )}
                        >
                          {item.title}
                        </div>
                        {item.description && (
                          <div className="mt-0.5 truncate text-xs text-muted-foreground">
                            {item.description}
                          </div>
                        )}
                      </div>

                      <div className="col-start-2 flex min-w-0 items-center gap-2 sm:col-start-auto">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent/20 font-mono text-[10px] font-semibold text-info">
                          {getInitials(item.assignee.name)}
                        </span>
                        <span
                          className={cn(
                            "truncate text-xs",
                            isDone
                              ? "text-muted-foreground"
                              : "text-foreground-secondary",
                          )}
                        >
                          {item.assignee.name}
                        </span>
                      </div>

                      <div className="col-start-2 font-mono text-xs text-muted-foreground sm:col-start-auto sm:text-right">
                        {item.dueDate ?? "—"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
