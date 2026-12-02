import type { z } from "zod";
import type {
  createCommentSchema,
  updateCommentSchema,
} from "../schema/comment.schema";
import type { UserSummary } from "./pbi.types";

export type CreateCommentRequest = z.infer<typeof createCommentSchema>;
export type UpdateCommentRequest = z.infer<typeof updateCommentSchema>;

export interface CommentResponse {
  id: string;
  pbiId: string | null;
  taskId: string | null;
  user: UserSummary;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommentListResponse {
  items: CommentResponse[];
}
