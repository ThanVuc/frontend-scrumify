import { useQuery } from "@tanstack/react-query";
import { listProjectEpics } from "../api";
import { SCRUM_QUERY_KEYS, type EpicQuery } from "../types";

export const useProjectEpics = (
  projectId: string | undefined,
  query?: EpicQuery,
) => {
  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.projectEpics(projectId, query),
    queryFn: () => listProjectEpics(projectId!, query),
    enabled: Boolean(projectId),
  });
};
