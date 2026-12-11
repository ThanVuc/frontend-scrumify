import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { useAuth } from "@/shared/hooks/useAuth";
import { completeTodayDailyCheckin } from "../api";
import { markDailyCheckinCompletedInSession } from "../services/dailyCheckinSession";
import {
  DAILY_CHECKIN_QUERY_KEYS,
  type CompleteDailyCheckinRequest,
} from "../types";

export const useCompleteDailyCheckin = (
  projectId: string,
  sprintId: string,
) => {
  const { user } = useAuth();

  return useMutation({
    mutationFn: (data: CompleteDailyCheckinRequest) =>
      completeTodayDailyCheckin(projectId, sprintId, data),
    onSuccess: (response) => {
      markDailyCheckinCompletedInSession(
        user?.id,
        response.sprintId,
        response.checkinDate,
      );
      queryClient.invalidateQueries({
        queryKey: DAILY_CHECKIN_QUERY_KEYS.today(user?.id, projectId, sprintId),
      });
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId],
      });
    },
  });
};
