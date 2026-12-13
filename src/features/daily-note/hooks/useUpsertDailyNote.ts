import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { DAILY_NOTE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { upsertDailyNote } from "../api";
import type { UpsertDailyNoteRequest } from "../types";

export const useUpsertDailyNote = (projectId: string, noteDate: string) => {
  return useMutation({
    mutationFn: (data: UpsertDailyNoteRequest) =>
      upsertDailyNote(projectId, noteDate, data),
    onSuccess: (saved) => {
      queryClient.setQueryData(
        DAILY_NOTE_QUERY_KEYS.byDate(projectId, noteDate),
        saved,
      );
    },
  });
};
