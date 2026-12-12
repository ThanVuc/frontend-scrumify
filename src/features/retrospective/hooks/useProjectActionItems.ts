import { useQuery } from "@tanstack/react-query";
import { RETROSPECTIVE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { listProjectActionItems } from "../api";
import type { ActionItemFilter } from "../types";

export const useProjectActionItems = (
  projectId: string | undefined,
  status: ActionItemFilter = "ALL",
) => {
  return useQuery({
    queryKey: RETROSPECTIVE_QUERY_KEYS.actionItems(projectId, status),
    queryFn: () => listProjectActionItems(projectId!, status),
    enabled: Boolean(projectId),
  });
};
