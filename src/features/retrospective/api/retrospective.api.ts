import { apiClient } from "@/shared/apis/apiClient";
import type {
  ActionItemFilter,
  ActionItemGroupListResponse,
  ActionItemResponse,
  CreateActionItemRequest,
  RetrospectiveStatusResponse,
  SprintRetrospectiveResponse,
  SubmitReflectionRequest,
  SubmitReflectionResponse,
  UpdateActionItemStatusRequest,
} from "../types";

export const getSprintRetrospective = async (
  projectId: string,
  sprintId: string,
): Promise<SprintRetrospectiveResponse> => {
  const response = await apiClient(
    `/projects/${projectId}/sprints/${sprintId}/retrospective`,
  );
  return response.json();
};

export const submitReflection = async (
  projectId: string,
  sprintId: string,
  data: SubmitReflectionRequest,
): Promise<SubmitReflectionResponse> => {
  const response = await apiClient(
    `/projects/${projectId}/sprints/${sprintId}/retrospective/submissions`,
    {
      method: "POST",
      body: data,
    },
  );
  return response.json();
};

export const dismissRetrospectiveItem = async (
  projectId: string,
  sprintId: string,
  itemId: string,
): Promise<void> => {
  await apiClient(
    `/projects/${projectId}/sprints/${sprintId}/retrospective/items/${itemId}`,
    {
      method: "DELETE",
    },
  );
};

export const createActionItem = async (
  projectId: string,
  sprintId: string,
  itemId: string,
  data: CreateActionItemRequest,
): Promise<ActionItemResponse> => {
  const response = await apiClient(
    `/projects/${projectId}/sprints/${sprintId}/retrospective/items/${itemId}/action-items`,
    {
      method: "POST",
      body: data,
    },
  );
  return response.json();
};

export const deleteActionItem = async (
  projectId: string,
  sprintId: string,
  actionItemId: string,
): Promise<void> => {
  await apiClient(
    `/projects/${projectId}/sprints/${sprintId}/retrospective/action-items/${actionItemId}`,
    {
      method: "DELETE",
    },
  );
};

export const completeRetrospective = async (
  projectId: string,
  sprintId: string,
): Promise<RetrospectiveStatusResponse> => {
  const response = await apiClient(
    `/projects/${projectId}/sprints/${sprintId}/retrospective/complete`,
    {
      method: "POST",
    },
  );
  return response.json();
};

export const listProjectActionItems = async (
  projectId: string,
  status?: ActionItemFilter,
): Promise<ActionItemGroupListResponse> => {
  const query = status && status !== "ALL" ? `?status=${status}` : "";
  const response = await apiClient(
    `/projects/${projectId}/retrospective/action-items${query}`,
  );
  return response.json();
};

export const updateActionItemStatus = async (
  projectId: string,
  actionItemId: string,
  data: UpdateActionItemStatusRequest,
): Promise<ActionItemResponse> => {
  const response = await apiClient(
    `/projects/${projectId}/retrospective/action-items/${actionItemId}`,
    {
      method: "PATCH",
      body: data,
    },
  );
  return response.json();
};
