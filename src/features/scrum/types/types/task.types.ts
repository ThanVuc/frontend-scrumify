import type { z } from "zod";
import type { TASK_KIND_FILTER } from "../constants/scrum.constants";
import type {
  createChecklistSchema,
  createTaskSchema,
  createWorklogSchema,
  taskStatusSchema,
  taskWorkTypeSchema,
} from "../schema/task.schema";
import type { CommentResponse } from "./comment.types";
import type {
  PaginationMeta,
  PbiPriority,
  SprintSummary,
  UserSummary,
} from "./pbi.types";

export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type TaskWorkType = z.infer<typeof taskWorkTypeSchema>;
export type TaskKindFilter =
  (typeof TASK_KIND_FILTER)[keyof typeof TASK_KIND_FILTER];

export type CreateTaskRequest = z.infer<typeof createTaskSchema>;
export type CreateChecklistRequest = z.infer<typeof createChecklistSchema>;
export type CreateWorklogRequest = z.infer<typeof createWorklogSchema>;

export interface PbiSummary {
  id: string;
  name: string;
  code: string;
}

export interface TaskResponse {
  id: string;
  code: string;
  pbi: PbiSummary;
  assignee?: UserSummary | null;
  sprint?: SprintSummary | null;
  title: string;
  description: string | null;
  status: TaskStatus | string;
  workType?: TaskWorkType | string;
  isDebt?: boolean;
  startDate?: string | null;
  dueDate?: string | null;
  priority: PbiPriority | string | number;
  estimatedTimeHour?: number | null;
  loggedHours?: number | null;
  createdBy: UserSummary;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
}

export type TaskSort = "position" | "-position" | "updatedAt" | "-updatedAt";

export interface TaskQuery {
  pbiId?: string;
  isDebt?: boolean;
  workType?: TaskWorkType;
  status?: TaskStatus;
  priority?: PbiPriority;
  assigneeId?: string;
  sprintId?: string;
  search?: string;
  sort?: TaskSort;
  page?: number;
  size?: number;
  pageIgnore?: boolean;
}

export interface TaskListResponse {
  items: TaskResponse[];
  pagination?: PaginationMeta | null;
}

export interface ChecklistResponse {
  id: string;
  taskId: string;
  name: string;
  isDone: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateChecklistRequest {
  name?: string;
  isDone?: boolean;
}

export interface WorklogResponse {
  id: string;
  taskId: string;
  assigneeId: string;
  timeHours: number;
  logDate: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateWorklogRequest {
  assigneeId?: string;
  timeHours?: number;
  logDate?: string;
  description?: string;
}

export interface TaskDetailResponse {
  task: TaskResponse;
  checklists: ChecklistResponse[];
  worklogs: WorklogResponse[];
  comments: CommentResponse[];
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  workType?: TaskWorkType;
  pbiId?: string;
  isDebt?: boolean;
  assigneeId?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  priority?: PbiPriority;
  estimatedTimeHour?: number | null;
  moveBelowTaskId?: string | null;
  archived?: boolean;
}
