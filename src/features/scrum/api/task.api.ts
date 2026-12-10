import { apiClient } from "@/shared/apis/apiClient";
import type {
  ChecklistResponse,
  CreateChecklistRequest,
  CreateTaskRequest,
  CreateWorklogRequest,
  TaskDetailResponse,
  TaskListResponse,
  TaskQuery,
  TaskResponse,
  UpdateChecklistRequest,
  UpdateTaskRequest,
  UpdateWorklogRequest,
  WorklogResponse,
} from "../types";

export const listProjectTasks = async (
  projectId: string,
  query: TaskQuery = {},
): Promise<TaskListResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/tasks`,
    {
      query: {
        pbiId: query.pbiId || undefined,
        isDebt: typeof query.isDebt === "boolean" ? query.isDebt : undefined,
        workType: query.workType || undefined,
        status: query.status || undefined,
        priority: query.priority || undefined,
        assigneeId: query.assigneeId || undefined,
        sprintId: query.sprintId || undefined,
        search: query.search?.trim() || undefined,
        sort: query.sort || undefined,
        page: query.page ?? undefined,
        size: query.size ?? undefined,
        pageIgnore:
          typeof query.pageIgnore === "boolean" ? query.pageIgnore : undefined,
      },
    },
  );
  return response.json();
};

export const getTaskDetail = async (
  projectId: string,
  taskId: string,
): Promise<TaskDetailResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
  );
  return response.json();
};

export const createTask = async (
  projectId: string,
  data: CreateTaskRequest,
): Promise<TaskResponse> => {
  const trimmedDescription = data.description.trim();
  const payload = {
    title: data.title.trim(),
    ...(trimmedDescription ? { description: trimmedDescription } : {}),
    pbiId: data.pbiId,
    workType: data.workType,
    isDebt: data.isDebt,
    ...(data.assigneeId ? { assigneeId: data.assigneeId } : {}),
    ...(data.startDate ? { startDate: data.startDate } : {}),
    ...(data.dueDate ? { dueDate: data.dueDate } : {}),
    priority: data.priority,
    ...(data.estimatedTimeHour !== null
      ? { estimatedTimeHour: data.estimatedTimeHour }
      : {}),
  };

  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/tasks`,
    {
      method: "POST",
      body: payload,
    },
  );
  return response.json();
};

export const updateTask = async (
  projectId: string,
  taskId: string,
  data: UpdateTaskRequest,
): Promise<TaskResponse> => {
  const response = await apiClient(
    `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: "PATCH",
      body: data,
    },
  );
  return response.json();
};

export const createChecklist = async (
  taskId: string,
  data: CreateChecklistRequest,
): Promise<ChecklistResponse> => {
  const response = await apiClient(
    `/tasks/${encodeURIComponent(taskId)}/checklists`,
    {
      method: "POST",
      body: { name: data.name.trim() },
    },
  );
  return response.json();
};

export const updateChecklist = async (
  checklistId: string,
  data: UpdateChecklistRequest,
): Promise<ChecklistResponse> => {
  const response = await apiClient(
    `/checklists/${encodeURIComponent(checklistId)}`,
    {
      method: "PATCH",
      body: data,
    },
  );
  return response.json();
};

export const deleteChecklist = async (checklistId: string): Promise<void> => {
  await apiClient(`/checklists/${encodeURIComponent(checklistId)}`, {
    method: "DELETE",
  });
};

export const createWorklog = async (
  taskId: string,
  data: CreateWorklogRequest,
): Promise<WorklogResponse> => {
  const trimmedDescription = data.description?.trim();
  const response = await apiClient(
    `/tasks/${encodeURIComponent(taskId)}/worklogs`,
    {
      method: "POST",
      body: {
        assigneeId: data.assigneeId,
        timeHours: data.timeHours,
        logDate: data.logDate,
        ...(trimmedDescription ? { description: trimmedDescription } : {}),
      },
    },
  );
  return response.json();
};

export const updateWorklog = async (
  worklogId: string,
  data: UpdateWorklogRequest,
): Promise<WorklogResponse> => {
  const response = await apiClient(
    `/worklogs/${encodeURIComponent(worklogId)}`,
    {
      method: "PATCH",
      body: data,
    },
  );
  return response.json();
};

export const deleteWorklog = async (worklogId: string): Promise<void> => {
  await apiClient(`/worklogs/${encodeURIComponent(worklogId)}`, {
    method: "DELETE",
  });
};
