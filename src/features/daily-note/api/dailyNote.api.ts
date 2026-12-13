import { apiClient } from "@/shared/apis/apiClient";
import type { DailyNoteResponse, UpsertDailyNoteRequest } from "../types";

export const getDailyNote = async (
  projectId: string,
  noteDate: string,
): Promise<DailyNoteResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/daily-notes/${encodeURIComponent(noteDate)}`,
  );
  return response.json();
};

export const upsertDailyNote = async (
  projectId: string,
  noteDate: string,
  data: UpsertDailyNoteRequest,
): Promise<DailyNoteResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/daily-notes/${encodeURIComponent(noteDate)}`,
    {
      method: "PUT",
      body: data,
    },
  );
  return response.json();
};
