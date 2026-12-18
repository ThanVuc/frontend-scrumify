import { useQuery } from "@tanstack/react-query";
import { STATISTICS_QUERY_KEYS } from "@/shared/constants/queryKeys";
import {
  getActiveSprintStatistic,
  getHistorySprintStatistic,
  getMyStatistic,
} from "../api";
import { MY_STATISTIC_RANGE, type MyStatisticRange } from "../types";

export const useActiveSprintStatistic = (projectId: string) => {
  return useQuery({
    queryKey: STATISTICS_QUERY_KEYS.activeSprint(projectId),
    queryFn: () => getActiveSprintStatistic(projectId),
    enabled: Boolean(projectId),
  });
};

export const useHistorySprintStatistic = (
  projectId: string,
  sprintId?: string,
) => {
  return useQuery({
    queryKey: STATISTICS_QUERY_KEYS.history(projectId, sprintId),
    queryFn: () => getHistorySprintStatistic(projectId, sprintId),
    enabled: Boolean(projectId),
  });
};

export const useMyStatistic = (
  projectId: string,
  range: MyStatisticRange = MY_STATISTIC_RANGE.ALL,
) => {
  return useQuery({
    queryKey: STATISTICS_QUERY_KEYS.me(projectId, range),
    queryFn: () => getMyStatistic(projectId, range),
    enabled: Boolean(projectId),
  });
};
