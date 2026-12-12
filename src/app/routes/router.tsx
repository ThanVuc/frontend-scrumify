import { createBrowserRouter, type RouteObject } from "react-router-dom";

import { ProtectedRoute } from "@/components/common";
import { authRoutes } from "@/features/auth/router";
import { retrospectiveProjectRoutes } from "@/features/retrospective";
import {
  scrumProjectRoutes,
  scrumRootRoutes,
} from "@/features/scrum/router";
import { ProjectWorkspaceShell, RootLayout } from "../layouts";

const projectRoutesWithRetrospective: RouteObject[] = scrumProjectRoutes.map(
  (route, index): RouteObject =>
    index === 0 && !route.index
      ? {
          ...route,
          children: [
            ...(route.children ?? []),
            ...retrospectiveProjectRoutes,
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
          ...scrumRootRoutes,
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
