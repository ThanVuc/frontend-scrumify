import { useQuery } from "@tanstack/react-query";
import { listProjectEpics } from "../api";
import { SCRUM_QUERY_KEYS } from "../types";

export const useProjectEpics = (projectId: string | undefined) => {
  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.projectEpics(projectId),
    queryFn: () => listProjectEpics(projectId!),
    enabled: Boolean(projectId),
  });
};
