import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LayersIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiErrorState, EmptySearchState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { ApiError } from "@/shared/types/error";
import { CreateEpicDialog } from "../components/epic/CreateEpicDialog";
import { EpicListRow } from "../components/epic/EpicListRow";
import { useProjectDetail, useProjectEpics } from "../hooks";

export const EpicListPage = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = id ?? "";

  const { getParam, setParams } = useUrlFilters();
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

  const handleClearSearch = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    setSearchInput("");
    setParams({ search: undefined });
  };

  const { data: project } = useProjectDetail(id);
  const {
    data: epicList,
    isLoading,
    isError,
    error,
    refetch,
  } = useProjectEpics(id, {
    search: debouncedSearch || undefined,
  });

  const epics = epicList?.items ?? [];

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {t("epic.list.title")}
          </h1>
          <p className="text-xs text-muted-foreground">
            {t("epic.list.subtitle")}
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

      {isLoading && (
        <div className="space-y-2.5">
          {[0, 1, 2].map((index) => (
            <Skeleton
              key={index}
              className="h-16 rounded-xl bg-white/[0.06]"
            />
          ))}
        </div>
      )}

      {isError && (
        <ApiErrorState
          title={t("epic.list.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && (
        <>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {searchInput.trim() && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleClearSearch}
                className="gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <XIcon className="size-3" />
                {t("epic.list.clearSearch")}
              </Button>
            )}
            <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 focus-within:border-foreground/20">
              <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder={t("epic.list.searchPlaceholder")}
                aria-label={t("epic.list.searchPlaceholder")}
                className="w-44 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-56"
              />
            </div>
          </div>

          {epics.length === 0 && debouncedSearch.trim() ? (
            <EmptySearchState
              title={t("epic.list.emptySearchTitle")}
              query={debouncedSearch}
              clearLabel={t("epic.list.clearSearch")}
              onClear={handleClearSearch}
            />
          ) : epics.length === 0 ? (
            <Card className="rounded-xl border border-dashed border-border bg-surface py-0 shadow-none ring-0">
              <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-white/[0.04]">
                  <LayersIcon className="size-5 text-info" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-foreground">
                    {t("epic.list.emptyTitle")}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {t("epic.list.emptyDescription")}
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
                  {t("epic.list.newEpic")}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {epics.map((epic) => (
                <EpicListRow
                  key={epic.id}
                  epic={epic}
                  onSelect={(epicId) =>
                    navigate(`/projects/${projectId}/epics/${epicId}`)
                  }
                />
              ))}
            </div>
          )}
        </>
      )}

      {project && (
        <CreateEpicDialog
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          project={project}
        />
      )}
    </div>
  );
};
