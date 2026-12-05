import type { z } from "zod";
import type {
  SPRINT_STATUS,
  SPRINT_STATUS_ACTION,
} from "../constants/scrum.constants";
import type {
  createSprintSchema,
  updateSprintSchema,
} from "../schema/sprint.schema";
import type { PbiResponse, UserSummary } from "./pbi.types";

export type SprintStatus = (typeof SPRINT_STATUS)[keyof typeof SPRINT_STATUS];
export type SprintStatusAction =
  (typeof SPRINT_STATUS_ACTION)[keyof typeof SPRINT_STATUS_ACTION];

export interface SprintQuery {
  pbiId?: string;
  epicId?: string;
  search?: string;
}

export interface SprintResponse {
  id: string;
  projectId: string;
  code?: string;
  name: string;
  goal?: string | null;
  status: string;
  startDate?: string | null;
  endDate?: string | null;
  completedAt?: string | null;
  createdBy: UserSummary;
  createdAt: string;
  updatedAt: string;
  pBIsCount?: number;
  sPCount?: number;
  resolvedSP?: number;
}

export interface SprintStatistic {
  activeVelocity: number;
  pace: number;
  completedPBIsCount: number;
  avgCommitment: number;
}

export interface SprintListResponse {
  items: SprintResponse[];
  statistic: SprintStatistic;
}

export interface SprintDetailResponse {
  sprint: SprintResponse;
}

export type CreateSprintRequest = z.infer<typeof createSprintSchema>;
export type UpdateSprintFormValues = z.infer<typeof updateSprintSchema>;

export interface UpdateSprintRequest {
  name?: string;
  goal?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}

export interface AddPbiToSprintRequest {
  sprintId: string;
  pbis: string[];
}

export interface SprintPbiResponse {
  sprintId: string;
  pbis: string[];
  addedAt: string;
}

export interface UpdateSprintStatusRequest {
  action: SprintStatusAction;
}

export interface SprintStatusResponse extends SprintResponse {
  donePbis?: PbiResponse[];
  unfinishedPbis?: PbiResponse[];
}
