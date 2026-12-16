import { useQuery } from "@tanstack/react-query";
import { DAILY_NEWS_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { getDailyNews } from "../api";

export const useDailyNews = () => {
  return useQuery({
    queryKey: DAILY_NEWS_QUERY_KEYS.workspace,
    queryFn: getDailyNews,
  });
};
