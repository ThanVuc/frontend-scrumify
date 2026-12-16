import { apiClient } from "@/shared/apis/apiClient";
import type { DailyNewsResponse, ProjectVisitResponse } from "../types";

export const getDailyNews = async (): Promise<DailyNewsResponse> => {
  const response = await apiClient("/daily-news");
  return response.json();
};

export const recordProjectVisit = async (
  projectId: string,
): Promise<ProjectVisitResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/visit`,
    {
      method: "POST",
    },
  );
  return response.json();
};
