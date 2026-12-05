import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { addPbisToSprint } from "../api";
import { SCRUM_QUERY_KEYS } from "../types";

type AddPbisToSprintVariables = {
  sprintId: string;
  pbis: string[];
};

export const useAddPbisToSprint = (projectId: string) => {
  return useMutation({
    mutationFn: ({ sprintId, pbis }: AddPbisToSprintVariables) =>
      addPbisToSprint(projectId, sprintId, pbis),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectSprintsRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.sprintDetail(projectId, variables.sprintId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectPbisRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectTasksRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectDetail(projectId),
      });
    },
  });
};
