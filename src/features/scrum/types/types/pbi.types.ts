import type { z } from "zod";
import type {
  createPbiSchema,
  pbiPrioritySchema,
  pbiStatusSchema,
  pbiTypeSchema,
  updatePbiSchema,
} from "../schema/pbi.schema";
import type { CommentResponse } from "./comment.types";

export type PbiType = z.infer<typeof pbiTypeSchema>;
export type PbiStatus = z.infer<typeof pbiStatusSchema>;
export type PbiPriority = z.infer<typeof pbiPrioritySchema>;
export type CreatePbiRequest = z.infer<typeof createPbiSchema>;
export type UpdatePbiRequest = z.infer<typeof updatePbiSchema>;

export interface PaginationMeta {
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

export interface BacklogQuery {
  status?: PbiStatus;
  type?: PbiType;
  epicId?: string;
  search?: string;
  page?: number;
  size?: number;
  pageIgnore?: boolean;
}

export interface EpicSummary {
  id: string;
  name: string;
}

export interface SprintSummary {
  id: string;
  name: string;
}

export interface UserSummary {
  id: string;
  name: string;
}

export interface PbiResponse {
  id: string;
  code: string;
  backlogId: string;
  epicId: string | null;
  sprintId?: string | null;
  epic?: EpicSummary | null;
  sprint?: SprintSummary | null;
  title: string;
  description: string | null;
  type: PbiType;
  status: PbiStatus | string;
  priority: PbiPriority | string;
  storyPoints: number | null;
  createdBy: UserSummary;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
}

export interface BacklogResponse {
  id: string;
  projectId: string;
  pbis: PbiResponse[];
  pagination?: PaginationMeta | null;
}

export interface PbiTaskItem {
  id: string;
  code?: string;
  title: string;
  status: string;
  isDebt?: boolean;
  priority?: string | number;
  assignee?: { id: string; name: string } | null;
  assigneeId?: string | null;
  createdBy?: UserSummary;
}

export interface PbiDetailResponse {
  pbi: PbiResponse;
  tasks: PbiTaskItem[];
  comments?: CommentResponse[];
}
