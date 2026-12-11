import { useQuery } from "@tanstack/react-query";
import { GUIDANCE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { getProjectGuidance } from "../api";
import { GUIDANCE_SCOPE, type GuidanceQueryParams } from "../types";

export const useProjectGuidance = (
  projectId?: string,
  params?: GuidanceQueryParams,
) => {
  const scope = params?.scope ?? GUIDANCE_SCOPE.ALL;
  const entityId = params?.entityId;

  return useQuery({
    queryKey: GUIDANCE_QUERY_KEYS.projectGuidance(projectId, scope, entityId),
    queryFn: () => getProjectGuidance(projectId!, { scope, entityId }),
    enabled: Boolean(projectId),
    staleTime: 15_000,
  });
};
