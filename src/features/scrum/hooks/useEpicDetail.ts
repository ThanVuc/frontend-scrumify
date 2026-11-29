import { useQuery } from "@tanstack/react-query";
import { getEpicDetail } from "../api";
import { SCRUM_QUERY_KEYS } from "../types";

export const useEpicDetail = (epicId: string | undefined) => {
  return useQuery({
    queryKey: SCRUM_QUERY_KEYS.epicDetail(epicId),
    queryFn: () => getEpicDetail(epicId!),
    enabled: Boolean(epicId),
  });
};
