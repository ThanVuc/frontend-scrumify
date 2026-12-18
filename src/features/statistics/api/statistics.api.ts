import { apiClient } from "@/shared/apis/apiClient";
import {
  MY_STATISTIC_RANGE,
  type ActiveSprintStatisticResponse,
  type HistorySprintStatisticResponse,
  type MyStatisticRange,
  type MyStatisticResponse,
} from "../types";

export const getActiveSprintStatistic = async (
  projectId: string,
): Promise<ActiveSprintStatisticResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/statistics/sprint`,
  );
  return response.json();
};

export const getHistorySprintStatistic = async (
  projectId: string,
  sprintId?: string,
): Promise<HistorySprintStatisticResponse> => {
  const query = sprintId ? `?sprintId=${encodeURIComponent(sprintId)}` : "";
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/statistics/history${query}`,
  );
  return response.json();
};

export const getMyStatistic = async (
  projectId: string,
  range: MyStatisticRange = MY_STATISTIC_RANGE.ALL,
): Promise<MyStatisticResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/statistics/me?range=${encodeURIComponent(range)}`,
  );
  return response.json();
};
