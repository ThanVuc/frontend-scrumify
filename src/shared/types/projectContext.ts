export interface ProjectContextMember {
  id: string;
  userId: string;
  name: string;
  role: string;
}

export interface ProjectOutletContext {
  project?: {
    id: string;
    name: string;
    members: ProjectContextMember[];
  };
  activeSprintRetroAllSubmitted?: boolean;
  onOpenActiveSprintRetroFeedback?: () => void;
  isDailyNoteOpen?: boolean;
  onToggleDailyNote?: () => void;
  isScrumHelpOpen?: boolean;
  onToggleScrumHelp?: () => void;
}
