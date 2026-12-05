import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { updateSprint } from "../api";
import { SCRUM_QUERY_KEYS, type UpdateSprintRequest } from "../types";

type UpdateSprintVariables = {
  sprintId: string;
  data: UpdateSprintRequest;
};

export const useUpdateSprint = (projectId: string) => {
  return useMutation({
    mutationFn: ({ sprintId, data }: UpdateSprintVariables) =>
      updateSprint(projectId, sprintId, data),
    onSuccess: (_updated, variables) => {
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectSprintsRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.sprintDetail(projectId, variables.sprintId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectDetail(projectId),
      });
    },
  });
};
