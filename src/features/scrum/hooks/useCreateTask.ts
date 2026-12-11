import { useMutation, useQueryClient } from "@tanstack/react-query";
import { GUIDANCE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { createTask } from "../api";
import { SCRUM_QUERY_KEYS, type CreateTaskRequest } from "../types";

export const useCreateTask = (projectId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskRequest) => {
      if (!projectId) {
        return Promise.reject(new Error("Project ID is required"));
      }
      return createTask(projectId, data);
    },
    onSuccess: (_task, variables) => {
      if (projectId) {
        queryClient.invalidateQueries({
          queryKey: SCRUM_QUERY_KEYS.projectTasksRoot(projectId),
        });
        queryClient.invalidateQueries({
          queryKey: GUIDANCE_QUERY_KEYS.projectRoot(projectId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.pbiDetail(variables.pbiId),
      });
    },
  });
};
