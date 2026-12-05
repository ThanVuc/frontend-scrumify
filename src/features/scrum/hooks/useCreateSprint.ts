import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { createSprint } from "../api";
import { SCRUM_QUERY_KEYS, type CreateSprintRequest } from "../types";

export const useCreateSprint = (projectId: string) => {
  return useMutation({
    mutationFn: (data: CreateSprintRequest) => createSprint(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectSprintsRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectDetail(projectId),
      });
    },
  });
};
