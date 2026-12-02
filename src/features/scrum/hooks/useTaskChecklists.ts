import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createChecklist, deleteChecklist, updateChecklist } from "../api";
import {
  SCRUM_QUERY_KEYS,
  type CreateChecklistRequest,
  type UpdateChecklistRequest,
} from "../types";

export const useTaskChecklists = (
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
  };

  const createMutation = useMutation({
    mutationFn: (data: CreateChecklistRequest) => {
      if (!taskId) {
        return Promise.reject(new Error("Task ID is required"));
      }
      return createChecklist(taskId, data);
    },
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      checklistId,
      data,
    }: {
      checklistId: string;
      data: UpdateChecklistRequest;
    }) => updateChecklist(checklistId, data),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (checklistId: string) => deleteChecklist(checklistId),
    onSuccess: invalidate,
  });

  return { createMutation, updateMutation, deleteMutation };
};
