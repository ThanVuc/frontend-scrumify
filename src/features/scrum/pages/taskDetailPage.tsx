import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { ApiErrorState } from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { ScrumCommentsSection } from "../components/comment/ScrumCommentsSection";
import { TaskChecklistSection } from "../components/task/detail/TaskChecklistSection";
import { TaskInlineContent } from "../components/task/detail/TaskInlineContent";
import { TaskPropertiesPanel } from "../components/task/detail/TaskPropertiesPanel";
import { useProjectDetail, useTaskDetail, useUpdateTask } from "../hooks";
import type { UpdateTaskRequest } from "../types";

export const TaskDetailPage = () => {
  const { t } = useTranslation();
  const { id, taskId } = useParams<{ id: string; taskId: string }>();
  const navigate = useNavigate();

  const projectId = id ?? "";
  const tasksPath = `/projects/${projectId}/tasks`;

  const { data: project } = useProjectDetail(id);
  const {
    data: detail,
    isLoading,
    isError,
    error,
    refetch,
  } = useTaskDetail(id, taskId);
  const updateTaskMutation = useUpdateTask(id);

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleUpdate = async (data: UpdateTaskRequest) => {
    if (!taskId) return;

    try {
      await updateTaskMutation.mutateAsync({ taskId, data });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.detail.updateError");
      toast.add({
        title: t("task.detail.updateErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleArchive = async () => {
    if (!taskId) return;

    try {
      await updateTaskMutation.mutateAsync({
        taskId,
        data: { archived: true },
      });
      toast.add({
        title: t("task.detail.archivedTitle"),
        description: t("task.detail.archivedDescription", {
          code: detail?.task.code ?? "",
        }),
        type: "success",
      });
      navigate(tasksPath);
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.detail.updateError");
      toast.add({
        title: t("task.detail.updateErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <Skeleton className="h-7 w-72 rounded-md bg-white/[0.06]" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="flex-1 space-y-4">
            <Skeleton className="h-9 w-3/4 rounded-lg bg-white/[0.06]" />
            <Skeleton className="h-16 w-full rounded-xl bg-white/[0.06]" />
            <Skeleton className="h-36 w-full rounded-xl bg-white/[0.06]" />
          </div>
          <Skeleton className="h-96 w-full rounded-xl bg-white/[0.06] lg:w-80" />
        </div>
      </div>
    );
  }

  if (isError || !detail) {
    return (
      <div className="mx-auto max-w-6xl">
        <ApiErrorState
          title={t("task.detail.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
          secondaryAction={{
            label: t("task.detail.backToTasks"),
            onClick: () => navigate(tasksPath),
          }}
        />
      </div>
    );
  }

  const { task, checklists, worklogs, comments } = detail;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          <TaskInlineContent
            key={task.id}
            projectId={projectId}
            task={task}
            isUpdating={updateTaskMutation.isPending}
            onUpdate={handleUpdate}
          />

          <TaskChecklistSection
            projectId={projectId}
            taskId={task.id}
            checklists={checklists}
          />

          <ScrumCommentsSection
            comments={comments}
            target={{ type: "task", projectId, taskId: task.id }}
          />
        </div>

        <TaskPropertiesPanel
          key={task.id}
          projectId={projectId}
          task={task}
          worklogs={worklogs}
          project={project}
          isUpdating={updateTaskMutation.isPending}
          onUpdate={handleUpdate}
          onArchive={handleArchive}
        />
      </div>
    </div>
  );
};
