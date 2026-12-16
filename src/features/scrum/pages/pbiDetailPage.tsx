import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LockIcon } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiErrorState, ConfirmDialog } from "@/components/common";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { ScrumCommentsSection } from "../components/comment/ScrumCommentsSection";
import { PbiInlineContent } from "../components/pbi/detail/PbiInlineContent";
import { PbiLinkedPbisSection } from "../components/pbi/detail/PbiLinkedPbisSection";
import { PbiPropertiesPanel } from "../components/pbi/detail/PbiPropertiesPanel";
import { PbiTasksSection } from "../components/pbi/detail/PbiTasksSection";
import { SprintTaskQuickPreviewSheet } from "../components/sprint/board/SprintTaskQuickPreviewSheet";
import { CreateTaskDialog } from "../components/task/CreateTaskDialog";
import { usePbiDetail, useProjectDetail, useUpdatePbi } from "../hooks";
import type { UpdatePbiRequest } from "../types";

export const PbiDetailPage = () => {
  const { t } = useTranslation();
  const { id, pbiId } = useParams<{ id: string; pbiId: string }>();
  const navigate = useNavigate();

  const projectId = id ?? "";
  const backlogPath = `/projects/${projectId}/pbis`;
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = useState(false);

  const { data: project } = useProjectDetail(id);
  const {
    data: detail,
    isLoading,
    isError,
    error,
    refetch,
  } = usePbiDetail(pbiId);
  const updatePbiMutation = useUpdatePbi(id);

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleUpdate = async (data: UpdatePbiRequest) => {
    if (!pbiId) return;

    try {
      await updatePbiMutation.mutateAsync({ pbiId, data });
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

  const handleArchive = async () => {
    if (!pbiId) return;

    try {
      await updatePbiMutation.mutateAsync({
        pbiId,
        data: { archived: true },
      });
      toast.add({
        title: t("pbi.detail.archivedTitle"),
        description: t("pbi.detail.archivedDescription", {
          code: detail?.pbi.code ?? "",
        }),
        type: "success",
      });
      navigate(backlogPath);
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

  if (isError || !detail) {
    return (
      <div className="mx-auto max-w-6xl">
        <ApiErrorState
          title={t("pbi.detail.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
          secondaryAction={{
            label: t("pbi.detail.backToBacklog"),
            onClick: () => navigate(backlogPath),
          }}
        />
      </div>
    );
  }

  const { pbi, tasks } = detail;
  const isLocked = Boolean(pbi.isLocked);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          {isLocked && (
            <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-200">
              <LockIcon className="text-amber-400" />
              <AlertTitle className="text-amber-300">
                {t("pbi.locked.bannerTitle")}
              </AlertTitle>
              <AlertDescription className="text-amber-200/80">
                {t("pbi.locked.bannerDescription")}
              </AlertDescription>
            </Alert>
          )}

          <PbiInlineContent
            key={pbi.id}
            pbi={pbi}
            isUpdating={updatePbiMutation.isPending}
            isLocked={isLocked}
            onUpdate={handleUpdate}
          />

          <PbiTasksSection
            projectId={projectId}
            tasks={tasks}
            isLocked={isLocked}
            onAddTask={() => {
              if (!isLocked) setIsCreateTaskOpen(true);
            }}
            onSelectTask={setSelectedTaskId}
          />

          <PbiLinkedPbisSection
            projectId={projectId}
            currentPbiId={pbi.id}
            isLocked={isLocked}
            linkedPbis={detail.linkedPbis ?? []}
            isUpdating={updatePbiMutation.isPending}
            onUpdateLinkedPbis={(linkedPbiIds) =>
              handleUpdate({ linkedPbiIds })
            }
          />

          <ScrumCommentsSection
            comments={detail.comments ?? []}
            target={{ type: "pbi", pbiId: pbi.id }}
            isLocked={isLocked}
          />
        </div>

        <PbiPropertiesPanel
          key={pbi.id}
          pbi={pbi}
          project={project}
          isUpdating={updatePbiMutation.isPending}
          onUpdate={handleUpdate}
          onArchive={() => setIsArchiveConfirmOpen(true)}
        />
      </div>

      <ConfirmDialog
        open={isArchiveConfirmOpen}
        onOpenChange={setIsArchiveConfirmOpen}
        title={t("pbi.detail.archiveConfirmTitle", { code: pbi.code })}
        description={t("pbi.detail.archiveConfirmDescription")}
        confirmLabel={t("pbi.detail.archive")}
        variant="destructive"
        isLoading={updatePbiMutation.isPending}
        onConfirm={async () => {
          await handleArchive();
          setIsArchiveConfirmOpen(false);
        }}
      />

      {project && !isLocked && (
        <CreateTaskDialog
          open={isCreateTaskOpen}
          onOpenChange={setIsCreateTaskOpen}
          project={project}
          defaultPbiId={pbi.id}
        />
      )}

      <SprintTaskQuickPreviewSheet
        open={Boolean(selectedTaskId)}
        onOpenChange={(open) => {
          if (!open) setSelectedTaskId(null);
        }}
        projectId={projectId}
        taskId={selectedTaskId}
        isLocked={isLocked}
        members={project?.members ?? []}
        pbis={[pbi]}
      />
    </div>
  );
};
