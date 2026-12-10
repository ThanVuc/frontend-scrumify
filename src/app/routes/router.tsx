import { createBrowserRouter } from "react-router-dom";

import { ProtectedRoute } from "@/components/common";
import { authRoutes } from "@/features/auth/router";
import { DailyCheckinGuard } from "@/features/daily-checkin";
import {
  scrumProjectRoutes,
  scrumRootRoutes,
} from "@/features/scrum/router";
import { RootLayout } from "../layouts";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          ...scrumRootRoutes,
          {
            element: <DailyCheckinGuard />,
            children: [...scrumProjectRoutes],
          },
        ],
      },
      ...authRoutes,
    ],
  },
]);
