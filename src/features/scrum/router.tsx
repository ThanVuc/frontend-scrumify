import type { RouteObject } from "react-router-dom";
import {
  ActiveSprintPage,
  EpicDetailPage,
  EpicListPage,
  PbiDetailPage,
  PbiListPage,
  ProjectLayout,
  ProjectOverviewPage,
  ProjectsPage,
  ScrumLayout,
  SprintListPage,
  TaskDetailPage,
  TaskListPage,
} from "./pages";

export const scrumRootRoutes: RouteObject[] = [
  {
    path: "/",
    element: <ScrumLayout />,
    children: [
      {
        index: true,
        element: <ProjectOverviewPage />,
      },
      {
        path: "projects",
        element: <ProjectsPage />,
      },
      {
        path: "supports",
        element: null,
      },
    ],
  },
];

export const scrumProjectRoutes: RouteObject[] = [
  {
    path: "/projects/:id",
    element: <ProjectLayout />,
    children: [
      {
        index: true,
        element: <ProjectOverviewPage />,
      },
      {
        path: "pbis",
        element: <PbiListPage />,
      },
      {
        path: "pbis/:pbiId",
        element: <PbiDetailPage />,
      },
      {
        path: "tasks",
        element: <TaskListPage />,
      },
      {
        path: "tasks/:taskId",
        element: <TaskDetailPage />,
      },
      {
        path: "epics",
        element: <EpicListPage />,
      },
      {
        path: "epics/:epicId",
        element: <EpicDetailPage />,
      },
      {
        path: "sprints/active",
        element: <ActiveSprintPage />,
      },
      {
        path: "sprints/:sprintId",
        element: <ActiveSprintPage />,
      },
      {
        path: "sprints",
        element: <SprintListPage />,
      },
    ],
  },
];

export const scrumRoutes: RouteObject[] = [
  ...scrumRootRoutes,
  ...scrumProjectRoutes,
];
