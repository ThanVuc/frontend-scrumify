import { useQuery } from "@tanstack/react-query";
import { getTaskDetail } from "../api";
import { SCRUM_QUERY_KEYS } from "../types";

export const useTaskDetail = (
  projectId: string | undefined,
  taskId: string | undefined,
) => {
  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.taskDetail(projectId, taskId),
    queryFn: () => getTaskDetail(projectId!, taskId!),
    enabled: Boolean(projectId && taskId),
  });
};
