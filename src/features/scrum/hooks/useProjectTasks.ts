import { useQuery } from "@tanstack/react-query";
import { listProjectTasks } from "../api";
import { SCRUM_QUERY_KEYS, type TaskQuery } from "../types";

export const useProjectTasks = (
  projectId: string | undefined,
  query: TaskQuery = {},
) => {
  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.projectTasks(projectId, query),
    queryFn: () => listProjectTasks(projectId!, query),
    enabled: Boolean(projectId),
  });
};
