import { useQuery } from "@tanstack/react-query";
import { listProjectTasks } from "../api";
import { SCRUM_QUERY_KEYS, type TaskQuery } from "../types";

export const useProjectTasks = (
  projectId: string | undefined,
  query: TaskQuery = {},
) => {
  const effectiveQuery: TaskQuery =
    query.page === undefined &&
    query.size === undefined &&
    query.pageIgnore === undefined
      ? { ...query, pageIgnore: true }
      : query;

  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.projectTasks(projectId, effectiveQuery),
    queryFn: () => listProjectTasks(projectId!, effectiveQuery),
    enabled: Boolean(projectId),
  });
};
