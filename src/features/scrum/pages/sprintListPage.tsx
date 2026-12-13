import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react";
import { useParams } from "react-router-dom";
import {
  ApiErrorState,
  ConfirmDialog,
  EmptySearchState,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { ApiError } from "@/shared/types/error";
import { CreateSprintDialog } from "../components/sprint/CreateSprintDialog";
import { PlanSprintDialog } from "../components/sprint/PlanSprintDialog";
import { SprintListRow } from "../components/sprint/SprintListRow";
import {
  getSprintDaysLeft,
  normalizeSprintStatus,
  SPRINT_STATUS_OPTIONS,
} from "../components/sprint/SprintMetadata";
import { SprintStatsCards } from "../components/sprint/SprintStatsCards";
import { UpdateSprintDialog } from "../components/sprint/UpdateSprintDialog";
import {
  useProjectDetail,
  useProjectSprints,
  useUpdateSprintStatus,
} from "../hooks";
import {
  SPRINT_STATUS,
  SPRINT_STATUS_ACTION,
  type SprintResponse,
  type SprintStatus,
} from "../types";

const STATUS_ORDER: Record<SprintStatus, number> = {
  [SPRINT_STATUS.ACTIVE]: 0,
  [SPRINT_STATUS.PLANNED]: 1,
  [SPRINT_STATUS.COMPLETED]: 2,
};

export const SprintListPage = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const projectId = id ?? "";

  const { getParam, getEnumParam, setParams } = useUrlFilters();

  const statusFilter =
    getEnumParam("status", SPRINT_STATUS_OPTIONS) ?? "ALL";
  const debouncedSearch = getParam("search") ?? "";
  const [searchInput, setSearchInput] = useState(debouncedSearch);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingSprint, setEditingSprint] = useState<SprintResponse | null>(
    null,
  );
  const [planningSprint, setPlanningSprint] = useState<SprintResponse | null>(
    null,
  );
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      setParams({ search: value.trim() || undefined });
    }, 500);
  };

  const handleClearSearch = () => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    setSearchInput("");
    setParams({ search: undefined, status: undefined });
  };

  const { data: project } = useProjectDetail(id);
  const { data, isLoading, isError, error, refetch } = useProjectSprints(id, {
    search: debouncedSearch.trim() || undefined,
  });
  const updateStatusMutation = useUpdateSprintStatus(projectId);
  const [pendingStatusAction, setPendingStatusAction] = useState<{
    sprint: SprintResponse;
    action: (typeof SPRINT_STATUS_ACTION)[keyof typeof SPRINT_STATUS_ACTION];
  } | null>(null);

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const allSprints = [...(data?.items ?? [])].sort(
    (a, b) =>
      STATUS_ORDER[normalizeSprintStatus(a.status)] -
      STATUS_ORDER[normalizeSprintStatus(b.status)],
  );

  const activeSprint = allSprints.find(
    (sprint) => normalizeSprintStatus(sprint.status) === SPRINT_STATUS.ACTIVE,
  );
  const activeDaysLeft = activeSprint
    ? getSprintDaysLeft(activeSprint.endDate)
    : null;
  const hasActiveSprint = Boolean(project?.activeSprint || activeSprint);

  const statusCounts: Record<SprintStatus, number> = {
    [SPRINT_STATUS.ACTIVE]: 0,
    [SPRINT_STATUS.PLANNED]: 0,
    [SPRINT_STATUS.COMPLETED]: 0,
  };
  for (const sprint of allSprints) {
    statusCounts[normalizeSprintStatus(sprint.status)] += 1;
  }

  const filteredSprints =
    statusFilter === "ALL"
      ? allSprints
      : allSprints.filter(
          (sprint) => normalizeSprintStatus(sprint.status) === statusFilter,
        );

  const handleStatusAction = async (
    sprint: SprintResponse,
    action: (typeof SPRINT_STATUS_ACTION)[keyof typeof SPRINT_STATUS_ACTION],
  ): Promise<boolean> => {
    try {
      await updateStatusMutation.mutateAsync({
        sprintId: sprint.id,
        data: { action },
      });
      toast.add({
        title:
          action === SPRINT_STATUS_ACTION.START
            ? t("sprint.statusToast.startedTitle")
            : t("sprint.statusToast.completedTitle"),
        description:
          action === SPRINT_STATUS_ACTION.START
            ? t("sprint.statusToast.startedDescription", { name: sprint.name })
            : t("sprint.statusToast.completedDescription", {
                name: sprint.name,
              }),
        type: "success",
      });
      return true;
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("sprint.statusToast.errorDescription");
      toast.add({
        title: t("sprint.statusToast.errorTitle"),
        description,
        type: "error",
      });
      return false;
    }
  };

  const hasFilters = Boolean(statusFilter !== "ALL" || debouncedSearch.trim());

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {t("sprint.list.title")}
          </h1>
          <p className="text-xs text-muted-foreground">
            {t("sprint.list.subtitle")}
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
          {t("sprint.list.newSprint")}
        </Button>
      </div>

      {data?.statistic && (
        <SprintStatsCards
          statistic={data.statistic}
          activeDaysLeft={activeDaysLeft}
        />
      )}

      {isLoading && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton
                key={index}
                className="h-20 rounded-xl bg-white/[0.06]"
              />
            ))}
          </div>
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-24 rounded-xl bg-white/[0.06]" />
          ))}
        </div>
      )}

      {isError && (
        <ApiErrorState
          title={t("sprint.list.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-surface p-1">
              <button
                type="button"
                onClick={() => setParams({ status: undefined })}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  statusFilter === "ALL"
                    ? "bg-surface-elevated text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{t("sprint.list.filterAll")}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {allSprints.length}
                </span>
              </button>
              {SPRINT_STATUS_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setParams({ status: option })}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    statusFilter === option
                      ? "bg-surface-elevated text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{t(`sprint.status.${option}`)}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {statusCounts[option]}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {hasFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleClearSearch}
                  className="gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <XIcon className="size-3" />
                  {t("pbi.list.clearFilters")}
                </Button>
              )}
              <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 focus-within:border-foreground/20">
                <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(event) => handleSearchChange(event.target.value)}
                  placeholder={t("sprint.list.searchPlaceholder")}
                  aria-label={t("sprint.list.searchPlaceholder")}
                  className="w-44 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-56"
                />
              </div>
            </div>
          </div>

          {filteredSprints.length === 0 ? (
            hasFilters ? (
              <EmptySearchState
                title={t("sprint.list.emptySearchTitle")}
                query={debouncedSearch}
                clearLabel={t("pbi.list.clearFilters")}
                onClear={handleClearSearch}
              />
            ) : (
              <Card className="rounded-xl border border-dashed border-border bg-surface py-0 shadow-none ring-0">
                <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-white/[0.04]">
                    <CalendarIcon className="size-5 text-info" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold text-foreground">
                      {t("sprint.list.emptyTitle")}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {t("sprint.list.emptyDescription")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!project}
                    onClick={() => setIsCreateOpen(true)}
                    className="mt-1 h-auto gap-1.5 rounded-full border-border bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground disabled:opacity-40"
                  >
                    <PlusIcon className="size-3.5" />
                    {t("sprint.list.newSprint")}
                  </Button>
                </CardContent>
              </Card>
            )
          ) : (
            <div className="space-y-2.5">
              {filteredSprints.map((sprint) => (
                <SprintListRow
                  key={sprint.id}
                  projectId={projectId}
                  sprint={sprint}
                  hasActiveSprint={hasActiveSprint}
                  isStatusUpdating={updateStatusMutation.isPending}
                  onEdit={setEditingSprint}
                  onPlan={setPlanningSprint}
                  onStart={(item) =>
                    setPendingStatusAction({
                      sprint: item,
                      action: SPRINT_STATUS_ACTION.START,
                    })
                  }
                  onComplete={(item) =>
                    setPendingStatusAction({
                      sprint: item,
                      action: SPRINT_STATUS_ACTION.COMPLETE,
                    })
                  }
                />
              ))}
            </div>
          )}
        </>
      )}

      {project && (
        <>
          <CreateSprintDialog
            open={isCreateOpen}
            onOpenChange={setIsCreateOpen}
            project={project}
          />
          <UpdateSprintDialog
            open={Boolean(editingSprint)}
            onOpenChange={(open) => {
              if (!open) setEditingSprint(null);
            }}
            projectId={project.id}
            projectName={project.name}
            sprint={editingSprint}
          />
          <PlanSprintDialog
            open={Boolean(planningSprint)}
            onOpenChange={(open) => {
              if (!open) setPlanningSprint(null);
            }}
            projectId={project.id}
            projectName={project.name}
            sprint={planningSprint}
            hasActiveSprint={hasActiveSprint}
            isStartingSprint={updateStatusMutation.isPending}
            onStartSprint={(item) =>
              handleStatusAction(item, SPRINT_STATUS_ACTION.START)
            }
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingStatusAction)}
        onOpenChange={(open) => {
          if (!open) setPendingStatusAction(null);
        }}
        title={
          pendingStatusAction?.action === SPRINT_STATUS_ACTION.COMPLETE
            ? t("sprint.actions.completeConfirmTitle", {
                name: pendingStatusAction.sprint.name,
              })
            : t("sprint.actions.startConfirmTitle", {
                name: pendingStatusAction?.sprint.name ?? "",
              })
        }
        description={
          pendingStatusAction?.action === SPRINT_STATUS_ACTION.COMPLETE
            ? t("sprint.actions.completeConfirmDescription")
            : t("sprint.actions.startConfirmDescription")
        }
        confirmLabel={
          pendingStatusAction?.action === SPRINT_STATUS_ACTION.COMPLETE
            ? t("sprint.actions.completeSprint")
            : t("sprint.actions.startSprint")
        }
        isLoading={updateStatusMutation.isPending}
        onConfirm={async () => {
          if (!pendingStatusAction) return;
          await handleStatusAction(
            pendingStatusAction.sprint,
            pendingStatusAction.action,
          );
          setPendingStatusAction(null);
        }}
      />
    </div>
  );
};
