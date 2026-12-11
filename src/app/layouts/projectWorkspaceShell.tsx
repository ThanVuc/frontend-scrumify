import { Outlet, useLocation, useParams } from "react-router-dom";
import { DailyCheckinGuard } from "@/features/daily-checkin";
import {
  GUIDANCE_SCOPE,
  GuidanceFloatingWidget,
  type GuidanceScope,
} from "@/features/guidance";
import { useProjectDetail } from "@/features/scrum";

type RouteGuidanceContext = {
  scope: GuidanceScope;
  entityId?: string;
};

const resolveRouteGuidanceContext = (
  pathname: string,
  params: { pbiId?: string; taskId?: string },
  activeSprintId?: string,
): RouteGuidanceContext => {
  if (params.pbiId) {
    return { scope: GUIDANCE_SCOPE.PBI, entityId: params.pbiId };
  }
  if (params.taskId) {
    return { scope: GUIDANCE_SCOPE.TASK, entityId: params.taskId };
  }
  if (pathname.endsWith("/sprints/active")) {
    return { scope: GUIDANCE_SCOPE.SPRINT, entityId: activeSprintId };
  }
  if (pathname.endsWith("/sprints")) {
    return { scope: GUIDANCE_SCOPE.SPRINT };
  }
  if (pathname.endsWith("/pbis")) {
    return { scope: GUIDANCE_SCOPE.PBI };
  }
  if (pathname.endsWith("/tasks")) {
    return { scope: GUIDANCE_SCOPE.TASK };
  }
  return { scope: GUIDANCE_SCOPE.ALL };
};

export const ProjectWorkspaceShell = () => {
  const { id, pbiId, taskId } = useParams<{
    id?: string;
    pbiId?: string;
    taskId?: string;
  }>();
  const location = useLocation();
  const { data: project } = useProjectDetail(id);

  const activeSprintId = project?.activeSprint?.id;
  const routeContext = resolveRouteGuidanceContext(
    location.pathname,
    { pbiId, taskId },
    activeSprintId,
  );

  return (
    <>
      <Outlet />
      <DailyCheckinGuard projectId={id} sprintId={activeSprintId} />
      {id && (
        <GuidanceFloatingWidget
          projectId={id}
          activeSprintId={activeSprintId}
          routeScope={routeContext.scope}
          routeEntityId={routeContext.entityId}
        />
      )}
    </>
  );
};
