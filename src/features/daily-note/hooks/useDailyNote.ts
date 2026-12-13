import { useQuery } from "@tanstack/react-query";
import { DAILY_NOTE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { getDailyNote } from "../api";

export const useDailyNote = (
  projectId: string | undefined,
  noteDate: string,
  enabled = true,
) => {
  return useQuery({
    queryKey: DAILY_NOTE_QUERY_KEYS.byDate(projectId, noteDate),
    queryFn: () => getDailyNote(projectId!, noteDate),
    enabled: Boolean(projectId && noteDate && enabled),
  });
};
