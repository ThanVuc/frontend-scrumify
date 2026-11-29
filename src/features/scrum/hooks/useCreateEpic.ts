import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { createEpic } from "../api";
import { SCRUM_QUERY_KEYS, type CreateEpicRequest } from "../types";

export const useCreateEpic = (projectId: string) => {
  return useMutation({
    mutationFn: (data: CreateEpicRequest) => createEpic(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectEpics(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.projectDetail(projectId),
      });
    },
  });
};
