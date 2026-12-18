import { Navigate, type RouteObject } from "react-router-dom";
import {
  HistorySprintStatisticPage,
  MyStatisticPage,
  SprintStatisticPage,
} from "./pages";

export const statisticsProjectRoutes: RouteObject[] = [
  {
    path: "statistics",
    element: <Navigate to="sprint" replace />,
  },
  {
    path: "statistics/sprint",
    element: <SprintStatisticPage />,
  },
  {
    path: "statistics/history",
    element: <HistorySprintStatisticPage />,
  },
  {
    path: "statistics/me",
    element: <MyStatisticPage />,
  },
];
