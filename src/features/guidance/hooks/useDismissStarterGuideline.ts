import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { GUIDANCE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { dismissStarterGuideline } from "../api";

export const useDismissStarterGuideline = (projectId: string) => {
  return useMutation({
    mutationFn: () => dismissStarterGuideline(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: GUIDANCE_QUERY_KEYS.projectRoot(projectId),
      });
    },
  });
};
