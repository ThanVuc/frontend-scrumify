import type { z } from "zod";
import type { createEpicSchema, updateEpicSchema } from "../schema/epic.schema";
import type { PbiStatus, UserSummary } from "./pbi.types";

export type CreateEpicRequest = z.infer<typeof createEpicSchema>;
export type UpdateEpicRequest = z.infer<typeof updateEpicSchema>;

export interface EpicQuery {
  search?: string;
}

export interface EpicItemStatistic {
  completionCount: number;
  inProgressCount: number;
  completionPercentage: number;
}

export interface EpicStatistic {
  totalEpics: number;
  totalPBIs: number;
  overallCompletion: number;
}

export interface EpicResponse {
  id: string;
  projectId: string;
  code: string;
  name: string;
  description: string | null;
  createdBy: UserSummary;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
}

export interface EpicListItem extends EpicResponse {
  statistic: EpicItemStatistic;
}

export interface EpicListResponse {
  items: EpicListItem[];
  statistic: EpicStatistic;
}

export interface EpicBacklogItem {
  id: string;
  title: string;
  status: PbiStatus | string;
  code: string;
  storyPoint: number | null;
}

export interface EpicDetailResponse extends EpicResponse {
  backlogItems: EpicBacklogItem[];
}
