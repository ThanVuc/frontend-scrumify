import { apiClient } from "@/shared/apis/apiClient";
import type {
  CommentListResponse,
  CommentResponse,
  CreateCommentRequest,
  UpdateCommentRequest,
} from "../types";

export const createPbiComment = async (
  pbiId: string,
  data: CreateCommentRequest,
): Promise<CommentResponse> => {
  const response = await apiClient(
    `/pbis/${encodeURIComponent(pbiId)}/comments`,
    {
      method: "POST",
      body: { content: data.content.trim() },
    },
  );
  return response.json();
};

export const listPbiComments = async (
  pbiId: string,
): Promise<CommentListResponse> => {
  const response = await apiClient(
    `/pbis/${encodeURIComponent(pbiId)}/comments`,
  );
  return response.json();
};

export const createTaskComment = async (
  taskId: string,
  data: CreateCommentRequest,
): Promise<CommentResponse> => {
  const response = await apiClient(
    `/tasks/${encodeURIComponent(taskId)}/comments`,
    {
      method: "POST",
      body: { content: data.content.trim() },
    },
  );
  return response.json();
};

export const listTaskComments = async (
  taskId: string,
): Promise<CommentListResponse> => {
  const response = await apiClient(
    `/tasks/${encodeURIComponent(taskId)}/comments`,
  );
  return response.json();
};

export const updateComment = async (
  commentId: string,
  data: UpdateCommentRequest,
): Promise<CommentResponse> => {
  const response = await apiClient(
    `/comments/${encodeURIComponent(commentId)}`,
    {
      method: "PATCH",
      body: { content: data.content.trim() },
    },
  );
  return response.json();
};

export const deleteComment = async (commentId: string): Promise<void> => {
  await apiClient(`/comments/${encodeURIComponent(commentId)}`, {
    method: "DELETE",
  });
};
