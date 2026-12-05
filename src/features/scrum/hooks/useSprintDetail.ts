import { useQuery } from "@tanstack/react-query";
import { getSprintDetail } from "../api";
import { SCRUM_QUERY_KEYS } from "../types";

export const useSprintDetail = (
  projectId: string | undefined,
  sprintId: string | undefined,
) => {
  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.sprintDetail(projectId, sprintId),
    queryFn: () => getSprintDetail(projectId!, sprintId!),
    enabled: Boolean(projectId && sprintId),
  });
};
