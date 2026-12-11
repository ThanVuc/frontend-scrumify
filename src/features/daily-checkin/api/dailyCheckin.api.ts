import { apiClient } from "@/shared/apis/apiClient";
import type {
  CompleteDailyCheckinRequest,
  DailyCheckinResponse,
  DailyCheckinTodayResponse,
} from "../types";

export const getTodayDailyCheckin = async (
  projectId: string,
  sprintId: string,
): Promise<DailyCheckinTodayResponse> => {
  const response = await apiClient(
    `/projects/${projectId}/sprints/${sprintId}/daily-checkins/today`,
  );
  return response.json();
};

export const completeTodayDailyCheckin = async (
  projectId: string,
  sprintId: string,
  data: CompleteDailyCheckinRequest,
): Promise<DailyCheckinResponse> => {
  const response = await apiClient(
    `/projects/${projectId}/sprints/${sprintId}/daily-checkins/today/complete`,
    {
      method: "POST",
      body: data,
    },
  );
  return response.json();
};
