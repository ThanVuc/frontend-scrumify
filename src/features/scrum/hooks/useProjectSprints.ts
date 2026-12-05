import { useQuery } from "@tanstack/react-query";
import { listProjectSprints } from "../api";
import { SCRUM_QUERY_KEYS, type SprintQuery } from "../types";

export const useProjectSprints = (
  projectId: string | undefined,
  query: SprintQuery = {},
) => {
  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.projectSprints(projectId, query),
    queryFn: () => listProjectSprints(projectId!, query),
    enabled: Boolean(projectId),
  });
};
