import { useInfiniteQuery } from "@tanstack/react-query";
import { listProjectPbis } from "../api";
import {
  DEFAULT_BACKLOG_PAGE_SIZE,
  SCRUM_QUERY_KEYS,
  type BacklogQuery,
} from "../types";

export const useInfiniteProjectPbis = (
  projectId: string | undefined,
  query: Omit<BacklogQuery, "page" | "size" | "pageIgnore"> = {},
  pageSize = DEFAULT_BACKLOG_PAGE_SIZE,
) => {
  return useInfiniteQuery({
    queryKey: SCRUM_QUERY_KEYS.projectPbisInfinite(projectId, {
      ...query,
      size: pageSize,
    }),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      listProjectPbis(projectId!, {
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
