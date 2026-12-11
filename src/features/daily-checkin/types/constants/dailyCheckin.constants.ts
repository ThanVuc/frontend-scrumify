export const DAILY_CHECKIN_SCENARIO = {
  COMPLETED: "COMPLETED",
  PARTIAL_WORKLOG: "PARTIAL_WORKLOG",
  NO_WORKLOG: "NO_WORKLOG",
  NO_ASSIGNED_TASKS: "NO_ASSIGNED_TASKS",
} as const;

export const DAILY_CHECKIN_STATUS = {
  LOGGED: "LOGGED",
  NO_WORKLOG_REASON: "NO_WORKLOG_REASON",
  ACKNOWLEDGED: "ACKNOWLEDGED",
} as const;

export const NO_WORKLOG_REASON = {
  DAY_OFF: "DAY_OFF",
  MEETINGS: "MEETINGS",
  BLOCKED: "BLOCKED",
  NO_PROGRESS: "NO_PROGRESS",
  OTHER: "OTHER",
} as const;

export const DAILY_CHECKIN_TASK_STATUS = {
  TODO: "TODO",
  INPROGRESS: "INPROGRESS",
  INREVIEW: "INREVIEW",
  DONE: "DONE",
} as const;

export const DAILY_CHECKIN_QUERY_KEYS = {
  today: (userId?: string, projectId?: string, sprintId?: string) =>
    ["daily-checkins", "today", userId, projectId, sprintId] as const,
};
