export type ScrumHelpTopicGroupId =
  | "getting-started"
  | "product-planning"
  | "during-sprint"
  | "sprint-completion"
  | "tips-and-tricks";

export type ScrumHelpCategory =
  | "SCRUM_GUIDE"
  | "SCRUMIFY_CONVENTION"
  | "PRACTICAL_TRICK";

export type ScrumHelpTopicId =
  | "scrum-overview"
  | "scrum-roles"
  | "scrum-events"
  | "scrum-artifacts"
  | "product-backlog"
  | "product-backlog-item"
  | "epics"
  | "story-points"
  | "sprint-planning"
  | "sprint-goal"
  | "active-sprint"
  | "tasks"
  | "daily-scrum"
  | "daily-checkin-note"
  | "increment"
  | "sprint-review"
  | "sprint-retrospective"
  | "user-story-template"
  | "acceptance-criteria"
  | "definition-of-done"
  | "task-sizing-rule"
  | "fibonacci-estimation"
  | "standup-3-questions"
  | "pr-and-code-review";

export interface ScrumHelpTopicContent {
  title: string;
  summary: string;
  whatIsIt: string;
  whyItMatters: string;
  howWeUseIt: string;
  scrumifyNote?: string;
  example: string;
}

export interface ScrumHelpTopic {
  id: ScrumHelpTopicId;
  groupId: ScrumHelpTopicGroupId;
  category: ScrumHelpCategory;
  relatedTopicIds: ScrumHelpTopicId[];
  content: {
    en: ScrumHelpTopicContent;
    vi: ScrumHelpTopicContent;
  };
}

export interface ScrumHelpGroup {
  id: ScrumHelpTopicGroupId;
  labelKey:
    | "scrumHelp.groups.gettingStarted"
    | "scrumHelp.groups.productPlanning"
    | "scrumHelp.groups.duringSprint"
    | "scrumHelp.groups.sprintCompletion"
    | "scrumHelp.groups.tipsAndTricks";
}

export type ScrumHelpContextLabelKey =
  | "scrumHelp.contexts.activeSprint"
  | "scrumHelp.contexts.retrospective"
  | "scrumHelp.contexts.sprints"
  | "scrumHelp.contexts.productBacklog"
  | "scrumHelp.contexts.epics"
  | "scrumHelp.contexts.tasks"
  | "scrumHelp.contexts.projectOverview";

export interface ScrumHelpContext {
  contextLabelKey: ScrumHelpContextLabelKey;
  defaultTopicId: ScrumHelpTopicId;
  relevantTopicIds: ScrumHelpTopicId[];
}
