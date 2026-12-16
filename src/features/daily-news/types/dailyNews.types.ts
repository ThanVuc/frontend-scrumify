export interface DailyNewsOverview {
  unfinishedAssignedTasksCount: number;
  inProgressTasksCount: number;
  doneTasksCount: number;
  totalAssignedTasksCount: number;
  activeProjectsCount: number;
}

export interface DailyNewsProjectSummary {
  id: string;
  name: string;
  code: string;
}

export interface DailyNewsSprintSummary {
  id: string;
  name: string;
}

export interface DailyNewsActiveSprintSummary {
  id: string;
  name: string;
  status: string;
}

export interface DailyNewsTaskItem {
  id: string;
  code: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  pbiId: string;
  project: DailyNewsProjectSummary;
  sprint: DailyNewsSprintSummary | null;
  updatedAt: string;
}

export interface DailyNewsRecentProjectItem {
  projectId: string;
  name: string;
  code: string;
  activeSprint: DailyNewsActiveSprintSummary | null;
  doneTasksCount: number;
  totalTasksCount: number;
  lastVisitedAt: string;
}

export interface DailyNewsResponse {
  overview: DailyNewsOverview;
  continueWorkingTasks: DailyNewsTaskItem[];
  recentProjects: DailyNewsRecentProjectItem[];
}

export interface ProjectVisitResponse {
  projectId: string;
  userId: string;
  lastVisitedAt: string;
}
