import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTask } from "../api";
import { SCRUM_QUERY_KEYS, type UpdateTaskRequest } from "../types";

export const useUpdateTask = (projectId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      data,
    }: {
      taskId: string;
      data: UpdateTaskRequest;
    }) => {
      if (!projectId) {
        return Promise.reject(new Error("Project ID is required"));
      }
      return updateTask(projectId, taskId, data);
    },
    onSuccess: (updated, { taskId, data }) => {
      if (projectId) {
        queryClient.invalidateQueries({
          queryKey: SCRUM_QUERY_KEYS.taskDetail(projectId, taskId),
        });
        queryClient.invalidateQueries({
          queryKey: SCRUM_QUERY_KEYS.projectTasksRoot(projectId),
        });
      }
      const affectedPbiId = data.pbiId ?? updated.pbi?.id;
      if (affectedPbiId) {
        queryClient.invalidateQueries({
          queryKey: SCRUM_QUERY_KEYS.pbiDetail(affectedPbiId),
        });
      }
    },
  });
};
