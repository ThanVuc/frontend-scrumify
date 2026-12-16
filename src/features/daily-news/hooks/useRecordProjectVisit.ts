import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { DAILY_NEWS_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { recordProjectVisit } from "../api";

export const useRecordProjectVisit = () => {
  return useMutation({
    mutationFn: (projectId: string) => recordProjectVisit(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: DAILY_NEWS_QUERY_KEYS.workspace,
      });
    },
  });
};
