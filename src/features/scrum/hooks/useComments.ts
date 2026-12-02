import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createPbiComment,
  createTaskComment,
  deleteComment,
  updateComment,
} from "../api";
import {
  SCRUM_QUERY_KEYS,
  type CreateCommentRequest,
  type UpdateCommentRequest,
} from "../types";

export type CommentTarget =
  | { type: "pbi"; pbiId: string }
  | { type: "task"; projectId: string; taskId: string };

export const useComments = (target: CommentTarget) => {
  const queryClient = useQueryClient();

  const invalidate = () => {
    if (target.type === "pbi") {
      queryClient.invalidateQueries({
        queryKey: SCRUM_QUERY_KEYS.pbiDetail(target.pbiId),
      });
      return;
    }

    queryClient.invalidateQueries({
      queryKey: SCRUM_QUERY_KEYS.taskDetail(target.projectId, target.taskId),
    });
  };

  const createMutation = useMutation({
    mutationFn: (data: CreateCommentRequest) => {
      if (target.type === "pbi") {
        return createPbiComment(target.pbiId, data);
      }
      return createTaskComment(target.taskId, data);
    },
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      commentId,
      data,
    }: {
      commentId: string;
      data: UpdateCommentRequest;
    }) => updateComment(commentId, data),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: invalidate,
  });

  return { createMutation, updateMutation, deleteMutation };
};
