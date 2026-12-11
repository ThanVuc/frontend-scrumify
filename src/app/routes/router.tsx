import { createBrowserRouter } from "react-router-dom";

import { ProtectedRoute } from "@/components/common";
import { authRoutes } from "@/features/auth/router";
import {
  scrumProjectRoutes,
  scrumRootRoutes,
} from "@/features/scrum/router";
import { ProjectWorkspaceShell, RootLayout } from "../layouts";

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
            children: [...scrumProjectRoutes],
          },
        ],
      },
      ...authRoutes,
    ],
  },
]);
