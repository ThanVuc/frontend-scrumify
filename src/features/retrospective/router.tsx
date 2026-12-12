import type { RouteObject } from "react-router-dom";
import {
  RetrospectiveActionItemsPage,
  SprintRetrospectivePage,
} from "./pages";

export const retrospectiveProjectRoutes: RouteObject[] = [
  {
    path: "sprints/:sprintId/retrospective",
    element: <SprintRetrospectivePage />,
  },
  {
    path: "retrospective/action-items",
    element: <RetrospectiveActionItemsPage />,
  },
];
