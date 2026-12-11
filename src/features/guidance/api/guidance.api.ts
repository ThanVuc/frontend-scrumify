import { apiClient } from "@/shared/apis/apiClient";
import type {
  DetectGuidanceResponse,
  GuidanceQueryParams,
  GuidanceResponse,
  StarterGuidelineDismissResponse,
  StarterGuidelineResponse,
} from "../types";

const buildGuidanceQueryString = (params?: GuidanceQueryParams): string => {
  const searchParams = new URLSearchParams();
  if (params?.scope) {
    searchParams.set("scope", params.scope);
  }
  if (params?.entityId) {
    searchParams.set("entityId", params.entityId);
  }
  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

export const getProjectGuidance = async (
  projectId: string,
  params?: GuidanceQueryParams,
): Promise<GuidanceResponse> => {
  const qs = buildGuidanceQueryString(params);
  const response = await apiClient(`/projects/${projectId}/guidance${qs}`);
  return response.json();
};

export const getStarterGuideline = async (
  projectId: string,
): Promise<StarterGuidelineResponse> => {
  const response = await apiClient(`/projects/${projectId}/guidance/starter`);
  return response.json();
};

export const dismissStarterGuideline = async (
  projectId: string,
): Promise<StarterGuidelineDismissResponse> => {
  const response = await apiClient(
    `/projects/${projectId}/guidance/starter/dismiss`,
    {
      method: "POST",
    },
  );
  return response.json();
};

export const getGuidanceWarnings = async (
  projectId: string,
  params?: GuidanceQueryParams,
): Promise<DetectGuidanceResponse> => {
  const qs = buildGuidanceQueryString(params);
  const response = await apiClient(
    `/projects/${projectId}/guidance/warnings${qs}`,
  );
  return response.json();
};
