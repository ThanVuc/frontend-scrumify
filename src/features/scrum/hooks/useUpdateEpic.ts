import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { updateEpic } from "../api";
import { SCRUM_QUERY_KEYS, type UpdateEpicRequest } from "../types";

type UpdateEpicVariables = {
  epicId: string;
  data: UpdateEpicRequest;
};

export const useUpdateEpic = (projectId?: string) => {
  return useMutation({
    mutationFn: ({ epicId, data }: UpdateEpicVariables) =>
      updateEpic(epicId, data),
    onSuccess: (_updated, variables) => {
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.epicDetail(variables.epicId),
      });
      if (projectId) {
        queryClient.invalidateQueries({
          queryKey: SCRUM_QUERY_KEYS.projectEpics(projectId),
        });
        queryClient.invalidateQueries({
          queryKey: SCRUM_QUERY_KEYS.projectPbisRoot(projectId),
        });
        queryClient.invalidateQueries({
          queryKey: SCRUM_QUERY_KEYS.projectDetail(projectId),
        });
      }
    },
  });
};
