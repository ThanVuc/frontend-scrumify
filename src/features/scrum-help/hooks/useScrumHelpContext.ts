import { useLocation } from "react-router-dom";
import type { ScrumHelpContext } from "../types";

export const resolveScrumHelpContext = (pathname: string): ScrumHelpContext => {
  if (pathname.endsWith("/sprints/active")) {
    return {
      contextLabelKey: "scrumHelp.contexts.activeSprint",
      defaultTopicId: "active-sprint",
      relevantTopicIds: [
        "active-sprint",
        "sprint-goal",
        "tasks",
        "daily-scrum",
        "daily-checkin-note",
        "standup-3-questions",
        "task-sizing-rule",
        "pr-and-code-review",
      ],
    };
  }

  if (pathname.includes("/retrospective")) {
    return {
      contextLabelKey: "scrumHelp.contexts.retrospective",
      defaultTopicId: "sprint-retrospective",
      relevantTopicIds: [
        "sprint-retrospective",
        "sprint-review",
        "increment",
      ],
    };
  }

  if (pathname.includes("/sprints")) {
    return {
      contextLabelKey: "scrumHelp.contexts.sprints",
      defaultTopicId: "sprint-planning",
      relevantTopicIds: [
        "sprint-planning",
        "sprint-goal",
        "active-sprint",
        "sprint-review",
        "fibonacci-estimation",
        "definition-of-done",
      ],
    };
  }

  if (pathname.includes("/pbis")) {
    return {
      contextLabelKey: "scrumHelp.contexts.productBacklog",
      defaultTopicId: "product-backlog",
      relevantTopicIds: [
        "product-backlog",
        "product-backlog-item",
        "story-points",
        "epics",
        "user-story-template",
        "acceptance-criteria",
        "fibonacci-estimation",
      ],
    };
  }

  if (pathname.includes("/epics")) {
    return {
      contextLabelKey: "scrumHelp.contexts.epics",
      defaultTopicId: "epics",
      relevantTopicIds: ["epics", "product-backlog", "product-backlog-item"],
    };
  }

  if (pathname.includes("/tasks")) {
    return {
      contextLabelKey: "scrumHelp.contexts.tasks",
      defaultTopicId: "tasks",
      relevantTopicIds: [
        "tasks",
        "product-backlog-item",
        "active-sprint",
        "daily-scrum",
        "task-sizing-rule",
        "pr-and-code-review",
      ],
    };
  }

  return {
    contextLabelKey: "scrumHelp.contexts.projectOverview",
    defaultTopicId: "scrum-overview",
    relevantTopicIds: [
      "scrum-overview",
      "scrum-roles",
      "scrum-events",
      "scrum-artifacts",
    ],
  };
};

export const useScrumHelpContext = (): ScrumHelpContext => {
  const { pathname } = useLocation();
  return resolveScrumHelpContext(pathname);
};
