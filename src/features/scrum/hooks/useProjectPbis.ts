import { useQuery } from "@tanstack/react-query";
import { listProjectPbis } from "../api";
import { SCRUM_QUERY_KEYS, type BacklogQuery } from "../types";

export const useProjectPbis = (
  projectId: string | undefined,
  query: BacklogQuery = {},
) => {
  const effectiveQuery: BacklogQuery =
    query.page === undefined &&
    query.size === undefined &&
    query.pageIgnore === undefined
      ? { ...query, pageIgnore: true }
      : query;

  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.projectPbis(projectId, effectiveQuery),
    queryFn: () => listProjectPbis(projectId!, effectiveQuery),
    enabled: Boolean(projectId),
  });
};
