import { useMutation, useQueryClient } from "@tanstack/react-query";
import { GUIDANCE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { createWorklog, deleteWorklog, updateWorklog } from "../api";
import {
  SCRUM_QUERY_KEYS,
  type CreateWorklogRequest,
  type UpdateWorklogRequest,
} from "../types";

export const useTaskWorklogs = (
  projectId: string | undefined,
  taskId: string | undefined,
) => {
  const queryClient = useQueryClient();

  const invalidate = () => {
    if (projectId && taskId) {
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.taskDetail(projectId, taskId),
      });
    }
    if (projectId) {
      queryClient.invalidateQueries({
        queryKey: GUIDANCE_QUERY_KEYS.projectRoot(projectId),
      });
    }
  };

  const createMutation = useMutation({
    mutationFn: (data: CreateWorklogRequest) => {
      if (!taskId) {
        return Promise.reject(new Error("Task ID is required"));
      }
      return createWorklog(taskId, data);
    },
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      worklogId,
      data,
    }: {
      worklogId: string;
      data: UpdateWorklogRequest;
    }) => updateWorklog(worklogId, data),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (worklogId: string) => deleteWorklog(worklogId),
    onSuccess: invalidate,
  });

  return { createMutation, updateMutation, deleteMutation };
};
