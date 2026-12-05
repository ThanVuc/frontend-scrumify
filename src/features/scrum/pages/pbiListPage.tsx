import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ListChecksIcon, PlusIcon } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ApiErrorState,
  EmptySearchState,
  InfiniteScrollSentinel,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { ApiError } from "@/shared/types/error";
import { CreatePbiDialog } from "../components/pbi/CreatePbiDialog";
import { PbiFilterBar } from "../components/pbi/PbiFilterBar";
import { PbiListRow } from "../components/pbi/PbiListRow";
import {
  PBI_STATUS_OPTIONS,
  PBI_TYPE_OPTIONS,
} from "../components/pbi/PbiMetadataBadges";
import {
  useInfiniteProjectPbis,
  useProjectDetail,
  useProjectEpics,
  useUpdatePbi,
} from "../hooks";
import type { EpicSummary } from "../types";

export const PbiListPage = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = id ?? "";

  const { getParam, getEnumParam, setParams } = useUrlFilters();

  const statusFilter = getEnumParam("status", PBI_STATUS_OPTIONS);
  const typeFilter = getEnumParam("type", PBI_TYPE_OPTIONS);
  const epicFilter = getParam("epicId");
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

  const { data: project } = useProjectDetail(id);
  const { data: epicList } = useProjectEpics(id);
  const {
    data: backlogPages,
    isLoading,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteProjectPbis(id, {
    status: statusFilter,
    type: typeFilter,
    epicId: epicFilter,
    search: debouncedSearch || undefined,
  });

  const updatePbiMutation = useUpdatePbi(id);

  const pbis = useMemo(() => {
    const seen = new Set<string>();
    const items = [];
    for (const page of backlogPages?.pages ?? []) {
      for (const pbi of page.pbis) {
        if (!seen.has(pbi.id)) {
          seen.add(pbi.id);
          items.push(pbi);
        }
      }
    }
    return items;
  }, [backlogPages]);

  const totalCount =
    backlogPages?.pages[0]?.pagination?.total ?? pbis.length;
  const epicMap = new Map<string, EpicSummary>();
  for (const epic of epicList?.items ?? []) {
    epicMap.set(epic.id, { id: epic.id, name: epic.name });
  }
  for (const pbi of pbis) {
    if (pbi.epic) {
      epicMap.set(pbi.epic.id, pbi.epic);
    }
  }
  const availableEpics = Array.from(epicMap.values());

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleMoveToTop = async (pbiId: string) => {
    try {
      await updatePbiMutation.mutateAsync({
        pbiId,
        data: { moveToTop: true },
      });
      toast.add({
        title: t("pbi.list.movedToTop"),
        type: "success",
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("pbi.detail.updateError");
      toast.add({
        title: t("pbi.detail.updateErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleClearFilters = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    setSearchInput("");
    setParams({
      status: undefined,
      type: undefined,
      epicId: undefined,
      search: undefined,
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {t("pbi.list.title")}
            </h1>
            {!isLoading && (
              <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
                {totalCount}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {t("pbi.list.subtitle")}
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

      <PbiFilterBar
        status={statusFilter}
        type={typeFilter}
        epicId={epicFilter}
        search={searchInput}
        epics={availableEpics}
        onStatusChange={(next) => setParams({ status: next })}
        onTypeChange={(next) => setParams({ type: next })}
        onEpicChange={(next) => setParams({ epicId: next })}
        onSearchChange={handleSearchChange}
        onClearAll={handleClearFilters}
      />

      {isLoading && (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton
              key={index}
              className="h-16 rounded-xl bg-white/[0.06]"
            />
          ))}
        </div>
      )}

      {isError && (
        <ApiErrorState
          title={t("pbi.list.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && (
        <>
          {pbis.length === 0 ? (
            statusFilter || typeFilter || epicFilter || debouncedSearch.trim() ? (
              <EmptySearchState
                title={t("pbi.list.emptySearchTitle")}
                query={debouncedSearch}
                onClear={handleClearFilters}
                className="rounded-xl border border-border bg-surface"
              />
            ) : (
              <Card className="rounded-xl border border-dashed border-border bg-surface py-0 shadow-none ring-0">
                <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-white/[0.04]">
                    <ListChecksIcon className="size-5 text-info" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold text-foreground">
                      {t("pbi.list.emptyTitle")}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {t("pbi.list.emptyDescription")}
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
                    {t("pbi.list.newPbi")}
                  </Button>
                </CardContent>
              </Card>
            )
          ) : (
            <div className="space-y-2.5">
              {pbis.map((pbi) => (
                <PbiListRow
                  key={pbi.id}
                  pbi={pbi}
                  onSelect={(pbiId) =>
                    navigate(`/projects/${projectId}/pbis/${pbiId}`)
                  }
                  onMoveToTop={handleMoveToTop}
                  isMovingToTop={
                    updatePbiMutation.isPending &&
                    updatePbiMutation.variables?.pbiId === pbi.id
                  }
                />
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
        </>
      )}

      {project && (
        <CreatePbiDialog
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          project={project}
        />
      )}
    </div>
  );
};
