import { apiClient } from "@/shared/apis/apiClient";
import type {
  CompleteDailyCheckinRequest,
  DailyCheckinResponse,
  DailyCheckinTodayResponse,
} from "../types";

export const getTodayDailyCheckin =
  async (): Promise<DailyCheckinTodayResponse> => {
    const response = await apiClient("/daily-checkins/today");
    return response.json();
  };

export const completeTodayDailyCheckin = async (
  data: CompleteDailyCheckinRequest,
): Promise<DailyCheckinResponse> => {
  const response = await apiClient("/daily-checkins/today/complete", {
    method: "POST",
    body: data,
  });
  return response.json();
};
