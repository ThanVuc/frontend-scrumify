import { useQuery } from "@tanstack/react-query";
import { RETROSPECTIVE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { getSprintRetrospective } from "../api";

export const useSprintRetrospective = (
  projectId: string | undefined,
  sprintId: string | undefined,
) => {
  return useQuery({
    queryKey: RETROSPECTIVE_QUERY_KEYS.sprintRetro(projectId, sprintId),
    queryFn: () => getSprintRetrospective(projectId!, sprintId!),
    enabled: Boolean(projectId && sprintId),
  });
};
