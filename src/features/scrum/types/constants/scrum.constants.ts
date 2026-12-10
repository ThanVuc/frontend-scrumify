import type { EpicQuery } from "../types/epic.types";
import type { BacklogQuery } from "../types/pbi.types";
import type { SprintQuery } from "../types/sprint.types";
import type { TaskQuery } from "../types/task.types";

export const PBI_STATUS = {
  TODO: "TODO",
  INPROGRESS: "INPROGRESS",
  INREVIEW: "INREVIEW",
  DONE: "DONE",
} as const;

export const TASK_STATUS = {
  TODO: "TODO",
  INPROGRESS: "INPROGRESS",
  INREVIEW: "INREVIEW",
  DONE: "DONE",
} as const;

export const TASK_KIND_FILTER = {
  ALL: "ALL",
  DEBT: "DEBT",
  TASK: "TASK",
} as const;

export const TASK_WORK_TYPE = {
  DEVELOPMENT: "DEVELOPMENT",
  BUG_FIX: "BUG_FIX",
  TESTING: "TESTING",
  DESIGN: "DESIGN",
  RESEARCH: "RESEARCH",
  DOCUMENTATION: "DOCUMENTATION",
  DEVOPS: "DEVOPS",
  OTHER: "OTHER",
} as const;

export const PBI_PRIORITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  HIGHEST: "HIGHEST",
} as const;

export const PROJECT_STAT_ICON = {
  PROJECTS: "projects",
  PBIS: "pbis",
  CONTRIBUTORS: "contributors",
} as const;

export const SPRINT_STATUS = {
  PLANNED: "PLANNED",
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
} as const;

export const SPRINT_STATUS_ACTION = {
  START: "START",
  COMPLETE: "COMPLETE",
} as const;

export const DEFAULT_BACKLOG_PAGE_SIZE = 50;

export const SCRUM_QUERY_KEYS = {
  projects: ["projects"] as const,
  projectDetail: (projectId: string | undefined) =>
    ["projects", projectId] as const,
  projectPbisRoot: (projectId: string | undefined) =>
    ["projects", projectId, "pbis"] as const,
  projectPbis: (projectId: string | undefined, query?: BacklogQuery) =>
    ["projects", projectId, "pbis", query] as const,
  projectPbisInfinite: (
    projectId: string | undefined,
    query?: Omit<BacklogQuery, "page" | "pageIgnore">,
  ) => ["projects", projectId, "pbis", "infinite", query] as const,
  pbiDetail: (pbiId: string | undefined) => ["pbis", pbiId] as const,
  epicsRoot: ["epics"] as const,
  projectEpics: (projectId: string | undefined, query?: EpicQuery) =>
    query
      ? (["projects", projectId, "epics", query] as const)
      : (["projects", projectId, "epics"] as const),
  epicDetail: (epicId: string | undefined) => ["epics", epicId] as const,
  projectTasksRoot: (projectId: string | undefined) =>
    ["projects", projectId, "tasks"] as const,
  projectTasks: (projectId: string | undefined, query?: TaskQuery) =>
    ["projects", projectId, "tasks", query] as const,
  projectTasksInfinite: (
    projectId: string | undefined,
    query?: Omit<TaskQuery, "page" | "pageIgnore">,
  ) => ["projects", projectId, "tasks", "infinite", query] as const,
  taskDetail: (projectId: string | undefined, taskId: string | undefined) =>
    ["projects", projectId, "tasks", taskId] as const,
  projectSprintsRoot: (projectId: string | undefined) =>
    ["projects", projectId, "sprints"] as const,
  projectSprints: (projectId: string | undefined, query?: SprintQuery) =>
    query
      ? (["projects", projectId, "sprints", query] as const)
      : (["projects", projectId, "sprints"] as const),
  sprintDetail: (projectId: string | undefined, sprintId: string | undefined) =>
    ["projects", projectId, "sprints", sprintId] as const,
};
