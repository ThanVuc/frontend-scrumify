import {
  createBrowserRouter,
  Navigate,
  type RouteObject,
} from "react-router-dom";

import { ProtectedRoute } from "@/components/common";
import { authRoutes } from "@/features/auth/router";
import { retrospectiveProjectRoutes } from "@/features/retrospective";
import { statisticsProjectRoutes } from "@/features/statistics";
import {
  scrumProjectRoutes,
  scrumRootRoutes,
} from "@/features/scrum/router";
import { ProjectWorkspaceShell, RootLayout } from "../layouts";
import { DailyNewsRoute } from "./dailyNewsRoute";

const rootRoutesWithDailyNews: RouteObject[] = scrumRootRoutes.map(
  (route, index): RouteObject =>
    index === 0 && !route.index
      ? {
          ...route,
          children: [
            ...(route.children ?? []).map((child) =>
              child.index
                ? {
                    ...child,
                    element: <DailyNewsRoute />,
                  }
                : child,
            ),
            {
              path: "daily-news",
              element: <Navigate to="/" replace />,
            },
          ],
        }
      : route,
);

const projectRoutesWithRetrospective: RouteObject[] = scrumProjectRoutes.map(
  (route, index): RouteObject =>
    index === 0 && !route.index
      ? {
          ...route,
          children: [
            ...(route.children ?? []),
            ...retrospectiveProjectRoutes,
            ...statisticsProjectRoutes,
          ],
        }
      : route,
);

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          ...rootRoutesWithDailyNews,
          {
            element: <ProjectWorkspaceShell />,
            children: [...projectRoutesWithRetrospective],
          },
        ],
      },
      ...authRoutes,
    ],
  },
]);
