import type { z } from "zod";
import type {
  createPbiSchema,
  pbiPrioritySchema,
  pbiStatusSchema,
  updatePbiSchema,
} from "../schema/pbi.schema";
import type { CommentResponse } from "./comment.types";
import type { TaskWorkType } from "./task.types";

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
  epicId?: string;
  unassignedEpic?: boolean;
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
  status: PbiStatus | string;
  priority: PbiPriority | string;
  storyPoints: number | null;
  createdBy: UserSummary;
  createdAt: string;
  updatedAt: string;
  isLocked?: boolean;
  lockedAt?: string | null;
  archivedAt?: string | null;
}

export type PbiLinkDirection = "OUTGOING" | "INCOMING";

export interface PbiLinkedSummary {
  id: string;
  code: string;
  title: string;
  status: PbiStatus | string;
  isLocked?: boolean;
}

export interface PbiLinkItem {
  id: string;
  direction: PbiLinkDirection | string;
  pbi: PbiLinkedSummary;
  createdAt: string;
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
  workType?: TaskWorkType | string;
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
  linkedPbis?: PbiLinkItem[];
}
