import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArchiveIcon,
  ArrowLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiErrorState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { AddPbisToEpicDialog } from "../components/epic/AddPbisToEpicDialog";
import { EpicBacklogSection } from "../components/epic/detail/EpicBacklogSection";
import { EpicInlineContent } from "../components/epic/detail/EpicInlineContent";
import { EpicPropertiesPanel } from "../components/epic/detail/EpicPropertiesPanel";
import { useEpicDetail, useUpdateEpic } from "../hooks";
import type { UpdateEpicRequest } from "../types";

export const EpicDetailPage = () => {
  const { t } = useTranslation();
  const { id, epicId } = useParams<{ id: string; epicId: string }>();
  const navigate = useNavigate();

  const projectId = id ?? "";
  const epicsPath = `/projects/${projectId}/epics`;

  const [isAddPbisOpen, setIsAddPbisOpen] = useState(false);
  const [unlinkingPbiId, setUnlinkingPbiId] = useState<string | null>(null);

  const {
    data: epic,
    isLoading,
    isError,
    error,
    refetch,
  } = useEpicDetail(epicId);
  const updateEpicMutation = useUpdateEpic(id);

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleUpdate = async (data: UpdateEpicRequest) => {
    if (!epicId) return;

    try {
      await updateEpicMutation.mutateAsync({ epicId, data });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("epic.detail.updateError");
      toast.add({
        title: t("epic.detail.updateErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleArchive = async () => {
    if (!epicId) return;

    try {
      await updateEpicMutation.mutateAsync({
        epicId,
        data: { archived: true },
      });
      toast.add({
        title: t("epic.detail.archivedTitle"),
        description: t("epic.detail.archivedDescription", {
          code: epic?.code ?? "",
        }),
        type: "success",
      });
      navigate(epicsPath);
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("epic.detail.updateError");
      toast.add({
        title: t("epic.detail.updateErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleUnlinkPbi = async (pbiId: string) => {
    if (!epicId || !epic) return;

    const remainingPbiIds = epic.backlogItems
      .map((item) => item.id)
      .filter((itemId) => itemId !== pbiId);

    setUnlinkingPbiId(pbiId);
    try {
      await updateEpicMutation.mutateAsync({
        epicId,
        data: { pbis: remainingPbiIds },
      });
      toast.add({
        title: t("epic.detail.unlinkedTitle"),
        type: "success",
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("epic.detail.updateError");
      toast.add({
        title: t("epic.detail.updateErrorTitle"),
        description,
        type: "error",
      });
    } finally {
      setUnlinkingPbiId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <Skeleton className="h-7 w-64 rounded-md bg-white/[0.06]" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="flex-1 space-y-4">
            <Skeleton className="h-9 w-3/4 rounded-lg bg-white/[0.06]" />
            <Skeleton className="h-28 w-full rounded-xl bg-white/[0.06]" />
            <Skeleton className="h-40 w-full rounded-xl bg-white/[0.06]" />
          </div>
          <Skeleton className="h-80 w-full rounded-xl bg-white/[0.06] lg:w-72" />
        </div>
      </div>
    );
  }

  if (isError || !epic) {
    return (
      <div className="mx-auto max-w-6xl">
        <ApiErrorState
          title={t("epic.detail.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
          secondaryAction={{
            label: t("epic.detail.backToEpics"),
            onClick: () => navigate(epicsPath),
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Link
            to={epicsPath}
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>{t("projectNav.epics")}</span>
          </Link>
          <ChevronRightIcon className="size-3.5" />
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono font-medium text-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-info" />
            {epic.code}
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={updateEpicMutation.isPending}
          onClick={handleArchive}
          className="h-auto gap-1.5 rounded-full border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive hover:bg-destructive/20 hover:text-destructive"
        >
          <ArchiveIcon className="size-3.5" />
          {t("epic.detail.archive")}
        </Button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          <EpicInlineContent
            key={epic.id}
            epic={epic}
            isUpdating={updateEpicMutation.isPending}
            onUpdate={handleUpdate}
          />

          <EpicBacklogSection
            items={epic.backlogItems}
            onSelectPbi={(pbiId) =>
              navigate(`/projects/${projectId}/pbis/${pbiId}`)
            }
            onAddPbiClick={() => setIsAddPbisOpen(true)}
            onUnlinkPbi={handleUnlinkPbi}
            unlinkingPbiId={unlinkingPbiId}
          />
        </div>

        <EpicPropertiesPanel epic={epic} />
      </div>

      <AddPbisToEpicDialog
        open={isAddPbisOpen}
        onOpenChange={setIsAddPbisOpen}
        epic={epic}
      />
    </div>
  );
};
