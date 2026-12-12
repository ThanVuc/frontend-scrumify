import type { z } from "zod";
import type {
  ACTION_ITEM_FILTER,
  ACTION_ITEM_STATUS,
  RETRO_ITEM_CATEGORY,
  RETRO_STATUS,
} from "../constants/retrospective.constants";
import type {
  createActionItemSchema,
  submitReflectionSchema,
  updateActionItemStatusSchema,
} from "../schema/retrospective.schema";

export type RetroStatus = (typeof RETRO_STATUS)[keyof typeof RETRO_STATUS];
export type RetroItemCategory =
  (typeof RETRO_ITEM_CATEGORY)[keyof typeof RETRO_ITEM_CATEGORY];
export type ActionItemStatus =
  (typeof ACTION_ITEM_STATUS)[keyof typeof ACTION_ITEM_STATUS];
export type ActionItemFilter =
  (typeof ACTION_ITEM_FILTER)[keyof typeof ACTION_ITEM_FILTER];

export interface SubmissionProgress {
  submittedCount: number;
  totalMembersCount: number;
  allSubmitted: boolean;
}

export interface RetrospectiveItemResponse {
  id: string;
  category: RetroItemCategory | string;
  content: string;
}

export interface RetrospectiveUserSummary {
  id: string;
  name: string;
}

export interface ActionItemResponse {
  id: string;
  title: string;
  description: string | null;
  assignee: RetrospectiveUserSummary;
  dueDate: string | null;
  status: ActionItemStatus | string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RetrospectiveImprovementResponse {
  id: string;
  content: string;
  actionItems: ActionItemResponse[];
}

export interface PreviousRetroSummary {
  sprintId: string;
  sprintName: string;
  needsImprovementItems: RetrospectiveImprovementResponse[];
}

export interface SprintRetrospectiveResponse {
  id: string;
  projectId: string;
  sprintId: string;
  sprintName: string;
  status: RetroStatus | string;
  submissionProgress: SubmissionProgress;
  hasCurrentUserSubmitted: boolean;
  wentWellItems: RetrospectiveItemResponse[];
  needsImprovementItems: RetrospectiveImprovementResponse[];
  previousRetro: PreviousRetroSummary | null;
  completedAt: string | null;
}

export interface SubmitReflectionResponse {
  retrospectiveId: string;
  status: RetroStatus | string;
  submissionProgress: SubmissionProgress;
  submittedAt: string;
}

export interface RetrospectiveStatusResponse {
  id: string;
  status: RetroStatus | string;
  completedAt: string;
}

export interface ActionItemCounts {
  all: number;
  open: number;
  done: number;
}

export interface ActionItemGroup {
  improvementItemId: string;
  improvementContent: string;
  sprintId: string;
  sprintName: string;
  actionItems: ActionItemResponse[];
}

export interface ActionItemGroupListResponse {
  counts: ActionItemCounts;
  groups: ActionItemGroup[];
}

export type SubmitReflectionRequest = z.infer<typeof submitReflectionSchema>;
export type CreateActionItemRequest = z.infer<typeof createActionItemSchema>;
export type UpdateActionItemStatusRequest = z.infer<
  typeof updateActionItemStatusSchema
>;
