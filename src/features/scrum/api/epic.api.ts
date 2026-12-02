import { apiClient } from "@/shared/apis/apiClient";
import type {
  CreateEpicRequest,
  EpicDetailResponse,
  EpicListResponse,
  EpicQuery,
  EpicResponse,
  UpdateEpicRequest,
} from "../types";

export const listProjectEpics = async (
  projectId: string,
  query: EpicQuery = {},
): Promise<EpicListResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/epics`,
    {
      query: {
        search: query.search?.trim() || undefined,
      },
    },
  );
  return response.json();
};

export const getEpicDetail = async (
  epicId: string,
): Promise<EpicDetailResponse> => {
  const response = await apiClient(`/epics/${encodeURIComponent(epicId)}`);
  return response.json();
};

export const createEpic = async (
  projectId: string,
  data: CreateEpicRequest,
): Promise<EpicResponse> => {
  const trimmedDescription = data.description.trim();
  const payload = {
    name: data.name.trim(),
    ...(trimmedDescription ? { description: trimmedDescription } : {}),
  };

  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/epics`,
    {
      method: "POST",
      body: payload,
    },
  );
  return response.json();
};

export const updateEpic = async (
  epicId: string,
  data: UpdateEpicRequest,
): Promise<EpicResponse> => {
  const response = await apiClient(`/epics/${encodeURIComponent(epicId)}`, {
    method: "PATCH",
    body: data,
  });
  return response.json();
};
