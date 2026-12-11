import type { z } from "zod";
import type {
  DAILY_CHECKIN_SCENARIO,
  DAILY_CHECKIN_STATUS,
  DAILY_CHECKIN_TASK_STATUS,
  NO_WORKLOG_REASON,
} from "../constants/dailyCheckin.constants";
import type {
  completeDailyCheckinSchema,
  dailyCheckinTaskUpdateItemSchema,
} from "../schema/dailyCheckin.schema";

export type DailyCheckinScenario =
  (typeof DAILY_CHECKIN_SCENARIO)[keyof typeof DAILY_CHECKIN_SCENARIO];

export type DailyCheckinStatus =
  (typeof DAILY_CHECKIN_STATUS)[keyof typeof DAILY_CHECKIN_STATUS];

export type NoWorklogReason =
  (typeof NO_WORKLOG_REASON)[keyof typeof NO_WORKLOG_REASON];

export type DailyCheckinTaskStatus =
  (typeof DAILY_CHECKIN_TASK_STATUS)[keyof typeof DAILY_CHECKIN_TASK_STATUS];

export interface DailyCheckinSummary {
  assignedTasksCount: number;
  loggedTasksCount: number;
  totalLoggedHours: number;
}

export interface DailyCheckinTaskItem {
  id: string;
  projectId: string;
  code: string;
  title: string;
  status: DailyCheckinTaskStatus | string;
  loggedHours: number;
  hasWorklog: boolean;
}

export interface DailyCheckinResponse {
  id: string;
  userId: string;
  sprintId: string;
  checkinDate: string;
  targetDate: string;
  status: DailyCheckinStatus | string;
  noWorklogReason: NoWorklogReason | string | null;
  customReason: string | null;
  completedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyCheckinTodayResponse {
  required: boolean;
  sprintId: string;
  checkinDate: string;
  targetDate: string;
  scenario: DailyCheckinScenario | string;
  summary: DailyCheckinSummary;
  assignedTasks: DailyCheckinTaskItem[];
  checkin: DailyCheckinResponse | null;
}

export type DailyCheckinTaskUpdateItem = z.infer<
  typeof dailyCheckinTaskUpdateItemSchema
>;

export type CompleteDailyCheckinRequest = z.infer<
  typeof completeDailyCheckinSchema
>;
