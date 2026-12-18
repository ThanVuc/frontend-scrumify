export const AUTH_QUERY_KEYS = {
  currentUser: ["auth", "current-user"] as const,
};

export const GUIDANCE_QUERY_KEYS = {
  projectRoot: (projectId: string | undefined) =>
    ["projects", projectId, "guidance"] as const,
  projectGuidance: (
    projectId: string | undefined,
    scope: string,
    entityId?: string,
  ) => ["projects", projectId, "guidance", scope, entityId ?? null] as const,
  starter: (projectId: string | undefined) =>
    ["projects", projectId, "guidance", "starter"] as const,
  warnings: (
    projectId: string | undefined,
    scope: string,
    entityId?: string,
  ) =>
    [
      "projects",
      projectId,
      "guidance",
      "warnings",
      scope,
      entityId ?? null,
    ] as const,
};

export const RETROSPECTIVE_QUERY_KEYS = {
  projectRoot: (projectId: string | undefined) =>
    ["projects", projectId, "retrospective"] as const,
  sprintRetro: (projectId: string | undefined, sprintId: string | undefined) =>
    ["projects", projectId, "retrospective", "sprint", sprintId] as const,
  actionItems: (projectId: string | undefined, status = "ALL") =>
    ["projects", projectId, "retrospective", "action-items", status] as const,
};

export const DAILY_NOTE_QUERY_KEYS = {
  projectRoot: (projectId: string | undefined) =>
    ["projects", projectId, "daily-notes"] as const,
  byDate: (projectId: string | undefined, noteDate: string) =>
    ["projects", projectId, "daily-notes", noteDate] as const,
};

export const DAILY_NEWS_QUERY_KEYS = {
  workspace: ["daily-news"] as const,
};

export const STATISTICS_QUERY_KEYS = {
  projectRoot: (projectId: string | undefined) =>
    ["projects", projectId, "statistics"] as const,
  activeSprint: (projectId: string | undefined) =>
    ["projects", projectId, "statistics", "sprint"] as const,
  history: (projectId: string | undefined, sprintId?: string) =>
    ["projects", projectId, "statistics", "history", sprintId ?? "latest"] as const,
  me: (projectId: string | undefined, range = "ALL") =>
    ["projects", projectId, "statistics", "me", range] as const,
};
