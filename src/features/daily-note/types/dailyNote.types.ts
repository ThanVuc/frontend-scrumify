export interface DailyNoteResponse {
  id: string | null;
  projectId: string;
  noteDate: string;
  whatWeDid: string;
  whatsNext: string;
  version: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UpsertDailyNoteRequest {
  whatWeDid: string;
  whatsNext: string;
  version: number;
}
