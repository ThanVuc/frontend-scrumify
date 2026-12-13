import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { ApiErrorState, ConfirmDialog } from "@/components/common";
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
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = useState(false);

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
    <div className="mx-auto max-w-6xl">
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

        <EpicPropertiesPanel
          epic={epic}
          isArchiving={updateEpicMutation.isPending}
          onArchive={() => setIsArchiveConfirmOpen(true)}
        />
      </div>

      <ConfirmDialog
        open={isArchiveConfirmOpen}
        onOpenChange={setIsArchiveConfirmOpen}
        title={t("epic.detail.archiveConfirmTitle", { code: epic.code })}
        description={t("epic.detail.archiveConfirmDescription")}
        confirmLabel={t("epic.detail.archive")}
        variant="destructive"
        isLoading={updateEpicMutation.isPending}
        onConfirm={async () => {
          await handleArchive();
          setIsArchiveConfirmOpen(false);
        }}
      />

      <AddPbisToEpicDialog
        open={isAddPbisOpen}
        onOpenChange={setIsAddPbisOpen}
        epic={epic}
      />
    </div>
  );
};
