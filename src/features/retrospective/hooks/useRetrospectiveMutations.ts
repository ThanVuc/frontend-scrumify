import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import {
  GUIDANCE_QUERY_KEYS,
  RETROSPECTIVE_QUERY_KEYS,
} from "@/shared/constants/queryKeys";
import {
  completeRetrospective,
  createActionItem,
  deleteActionItem,
  dismissRetrospectiveItem,
  submitReflection,
  updateActionItemStatus,
} from "../api";
import type {
  CreateActionItemRequest,
  SubmitReflectionRequest,
  UpdateActionItemStatusRequest,
} from "../types";

export const useSubmitReflection = (projectId: string, sprintId: string) => {
  return useMutation({
    mutationFn: (data: SubmitReflectionRequest) =>
      submitReflection(projectId, sprintId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.sprintRetro(projectId, sprintId),
      });
    },
  });
};

export const useDismissRetroItem = (projectId: string, sprintId: string) => {
  return useMutation({
    mutationFn: (itemId: string) =>
      dismissRetrospectiveItem(projectId, sprintId, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.sprintRetro(projectId, sprintId),
      });
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.projectRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: GUIDANCE_QUERY_KEYS.projectRoot(projectId),
      });
    },
  });
};

export const useCreateActionItem = (projectId: string, sprintId: string) => {
  return useMutation({
    mutationFn: ({
      itemId,
      data,
    }: {
      itemId: string;
      data: CreateActionItemRequest;
    }) => createActionItem(projectId, sprintId, itemId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.sprintRetro(projectId, sprintId),
      });
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.projectRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: GUIDANCE_QUERY_KEYS.projectRoot(projectId),
      });
    },
  });
};

export const useDeleteActionItem = (projectId: string, sprintId: string) => {
  return useMutation({
    mutationFn: (actionItemId: string) =>
      deleteActionItem(projectId, sprintId, actionItemId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.sprintRetro(projectId, sprintId),
      });
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.projectRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: GUIDANCE_QUERY_KEYS.projectRoot(projectId),
      });
    },
  });
};

export const useCompleteRetrospective = (
  projectId: string,
  sprintId: string,
) => {
  return useMutation({
    mutationFn: () => completeRetrospective(projectId, sprintId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.sprintRetro(projectId, sprintId),
      });
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.projectRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: GUIDANCE_QUERY_KEYS.projectRoot(projectId),
      });
    },
  });
};

export const useUpdateActionItemStatus = (projectId: string) => {
  return useMutation({
    mutationFn: ({
      actionItemId,
      data,
    }: {
      actionItemId: string;
      data: UpdateActionItemStatusRequest;
    }) => updateActionItemStatus(projectId, actionItemId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: RETROSPECTIVE_QUERY_KEYS.projectRoot(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: GUIDANCE_QUERY_KEYS.projectRoot(projectId),
      });
    },
  });
};
