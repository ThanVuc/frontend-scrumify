import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/shared/hooks/useAuth";
import { getTodayDailyCheckin } from "../api";
import {
  isDailyCheckinCompletedInSession,
  markDailyCheckinCompletedInSession,
} from "../services/dailyCheckinSession";
import { DAILY_CHECKIN_QUERY_KEYS } from "../types";

export const useTodayDailyCheckin = () => {
  const { user, isAuthenticated } = useAuth();
  const isCachedCompleted = isDailyCheckinCompletedInSession(user?.id);

  const query = useQuery({
    queryKey: DAILY_CHECKIN_QUERY_KEYS.today(user?.id),
    queryFn: async () => {
      const result = await getTodayDailyCheckin();
      if (!result.required) {
        markDailyCheckinCompletedInSession(user?.id, result.checkinDate);
      }
      return result;
    },
    enabled: isAuthenticated && Boolean(user?.id) && !isCachedCompleted,
    staleTime: 60_000,
    retry: 1,
  });

  return {
    ...query,
    isCachedCompleted,
  };
};
