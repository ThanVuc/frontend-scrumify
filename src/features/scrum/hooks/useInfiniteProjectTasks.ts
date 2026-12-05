import { useInfiniteQuery } from "@tanstack/react-query";
import { listProjectTasks } from "../api";
import {
  DEFAULT_BACKLOG_PAGE_SIZE,
  SCRUM_QUERY_KEYS,
  type TaskQuery,
} from "../types";

export const useInfiniteProjectTasks = (
  projectId: string | undefined,
  query: Omit<TaskQuery, "page" | "size" | "pageIgnore"> = {},
  pageSize = DEFAULT_BACKLOG_PAGE_SIZE,
) => {
  return useInfiniteQuery({
    queryKey: SCRUM_QUERY_KEYS.projectTasksInfinite(projectId, {
      ...query,
      size: pageSize,
    }),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      listProjectTasks(projectId!, {
        ...query,
        page: pageParam,
        size: pageSize,
      }),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage.pagination;
      if (!pagination || pagination.page >= pagination.totalPages) {
        return undefined;
      }
      return pagination.page + 1;
    },
    enabled: Boolean(projectId),
  });
};
