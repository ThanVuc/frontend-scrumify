import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LayersIcon, PlusIcon } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiErrorState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { CreateEpicDialog } from "../components/epic/CreateEpicDialog";
import { EpicListRow } from "../components/epic/EpicListRow";
import { EpicStatsCards } from "../components/epic/EpicStatsCards";
import { useProjectDetail, useProjectEpics } from "../hooks";

export const EpicListPage = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = id ?? "";

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: project } = useProjectDetail(id);
  const {
    data: epicList,
    isLoading,
    isError,
    error,
    refetch,
  } = useProjectEpics(id);

  const epics = epicList?.items ?? [];
  const statistic = epicList?.statistic ?? {
    totalEpics: 0,
    totalPBIs: 0,
    overallCompletion: 0,
  };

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
          disabled={!project}
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex h-auto items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-[13px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover disabled:opacity-40"
        >
          <PlusIcon className="size-3.5" />
          {t("epic.list.newEpic")}
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <Skeleton
                key={index}
                className="h-[74px] rounded-xl bg-white/[0.06]"
              />
            ))}
          </div>
          <div className="space-y-2.5">
            {[0, 1, 2].map((index) => (
              <Skeleton
                key={index}
                className="h-16 rounded-xl bg-white/[0.06]"
              />
            ))}
          </div>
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
          <EpicStatsCards statistic={statistic} />

          {epics.length === 0 ? (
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
                  disabled={!project}
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-1 inline-flex h-auto items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-[13px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover disabled:opacity-40"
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
