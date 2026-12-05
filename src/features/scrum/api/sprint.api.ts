import { apiClient } from "@/shared/apis/apiClient";
import type {
  CreateSprintRequest,
  SprintDetailResponse,
  SprintListResponse,
  SprintPbiResponse,
  SprintQuery,
  SprintResponse,
  SprintStatusResponse,
  UpdateSprintRequest,
  UpdateSprintStatusRequest,
} from "../types";

export const listProjectSprints = async (
  projectId: string,
  query: SprintQuery = {},
): Promise<SprintListResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/sprints`,
    {
      query: {
        pbiId: query.pbiId || undefined,
        epicId: query.epicId || undefined,
        search: query.search?.trim() || undefined,
      },
    },
  );
  return response.json();
};

export const getSprintDetail = async (
  projectId: string,
  sprintId: string,
): Promise<SprintDetailResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/sprints/${encodeURIComponent(sprintId)}`,
  );
  return response.json();
};

export const createSprint = async (
  projectId: string,
  data: CreateSprintRequest,
): Promise<SprintResponse> => {
  const trimmedGoal = data.goal.trim();
  const payload = {
    name: data.name.trim(),
    ...(trimmedGoal ? { goal: trimmedGoal } : {}),
    ...(data.startDate ? { startDate: data.startDate } : {}),
    ...(data.endDate ? { endDate: data.endDate } : {}),
  };

  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/sprints`,
    {
      method: "POST",
      body: payload,
    },
  );
  return response.json();
};

export const updateSprint = async (
  projectId: string,
  sprintId: string,
  data: UpdateSprintRequest,
): Promise<SprintResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/sprints/${encodeURIComponent(sprintId)}`,
    {
      method: "PATCH",
      body: data,
    },
  );
  return response.json();
};

export const addPbisToSprint = async (
  projectId: string,
  sprintId: string,
  pbis: string[],
): Promise<SprintPbiResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/sprints/${encodeURIComponent(sprintId)}/pbis`,
    {
      method: "POST",
      body: {
        sprintId,
        pbis,
      },
    },
  );
  return response.json();
};

export const updateSprintStatus = async (
  projectId: string,
  sprintId: string,
  data: UpdateSprintStatusRequest,
): Promise<SprintStatusResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/sprints/${encodeURIComponent(sprintId)}/status`,
    {
      method: "PATCH",
      body: {
        action: data.action,
      },
    },
  );
  return response.json();
};
