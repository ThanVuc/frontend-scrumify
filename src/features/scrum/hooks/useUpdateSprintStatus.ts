import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { updateSprintStatus } from "../api";
import {
  SCRUM_QUERY_KEYS,
  type UpdateSprintStatusRequest,
} from "../types";

type UpdateSprintStatusVariables = {
  sprintId: string;
  data: UpdateSprintStatusRequest;
};

export const useUpdateSprintStatus = (projectId: string) => {
  return useMutation({
    mutationFn: ({ sprintId, data }: UpdateSprintStatusVariables) =>
      updateSprintStatus(projectId, sprintId, data),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectSprintsRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.sprintDetail(projectId, variables.sprintId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectDetail(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectPbisRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: ["pbis"],
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectTasksRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projects,
      });
    },
  });
};
