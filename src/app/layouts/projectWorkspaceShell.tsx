import { useEffect, useState } from "react";
import { Outlet, useLocation, useParams } from "react-router-dom";
import { DailyCheckinGuard } from "@/features/daily-checkin";
import { recordProjectVisit } from "@/features/daily-news";
import { DailyNoteFloatingPanel } from "@/features/daily-note";
import {
  GUIDANCE_SCOPE,
  GuidanceFloatingWidget,
  isStarterHelpOpened,
  markStarterHelpOpened,
  type GuidanceScope,
} from "@/features/guidance";
import {
  RetroFeedbackModal,
  useSprintRetrospective,
} from "@/features/retrospective";
import { useProjectDetail } from "@/features/scrum";
import { ScrumHelpPanel } from "@/features/scrum-help";
import { queryClient } from "@/lib/query-client";
import { DAILY_NEWS_QUERY_KEYS } from "@/shared/constants/queryKeys";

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
  const [isRetroFeedbackOpen, setIsRetroFeedbackOpen] = useState(false);
  const [isDailyNoteOpen, setIsDailyNoteOpen] = useState(false);
  const [isScrumHelpOpen, setIsScrumHelpOpen] = useState(false);
  const [dailyNoteProjectId, setDailyNoteProjectId] = useState<string | null>(
    null,
  );
  const [openedHelpProjects, setOpenedHelpProjects] = useState<
    Record<string, boolean>
  >({});
  const { data: project } = useProjectDetail(id);

  const isDailyNoteActive = Boolean(
    id && dailyNoteProjectId === id && isDailyNoteOpen,
  );
  const hasOpenedDailyNote = Boolean(id && dailyNoteProjectId === id);
  const isScrumHelpOpened = Boolean(
    id && (openedHelpProjects[id] || isStarterHelpOpened(id)),
  );

  const handleOpenDailyNote = () => {
    if (!id) return;
    setIsScrumHelpOpen(false);
    if (dailyNoteProjectId !== id) {
      setDailyNoteProjectId(id);
    }
    setIsDailyNoteOpen(true);
  };

  const handleToggleDailyNote = () => {
    if (!id) return;
    setIsScrumHelpOpen(false);
    if (dailyNoteProjectId !== id) {
      setDailyNoteProjectId(id);
      setIsDailyNoteOpen(true);
      return;
    }
    setIsDailyNoteOpen((prev) => !prev);
  };

  const markHelpCompletedForProject = (projectId: string) => {
    markStarterHelpOpened(projectId);
    setOpenedHelpProjects((prev) =>
      prev[projectId] ? prev : { ...prev, [projectId]: true },
    );
  };

  const handleOpenScrumHelp = () => {
    if (!id) return;
    setIsDailyNoteOpen(false);
    setIsScrumHelpOpen(true);
    markHelpCompletedForProject(id);
  };

  const handleToggleScrumHelp = () => {
    setIsScrumHelpOpen((prev) => {
      const next = !prev;
      if (next) {
        setIsDailyNoteOpen(false);
        if (id) {
          markHelpCompletedForProject(id);
        }
      }
      return next;
    });
  };

  const activeSprintId = project?.activeSprint?.id;

  useEffect(() => {
    if (!id) return;
    void recordProjectVisit(id)
      .then(() =>
        queryClient.invalidateQueries({
          queryKey: DAILY_NEWS_QUERY_KEYS.workspace,
        }),
      )
      .catch(() => undefined);
  }, [id]);
  const { data: activeSprintRetro } = useSprintRetrospective(
    id,
    activeSprintId,
  );
  const routeContext = resolveRouteGuidanceContext(
    location.pathname,
    { pbiId, taskId },
    activeSprintId,
  );

  return (
    <>
      <Outlet
        context={{
          activeSprintRetroAllSubmitted: Boolean(
            activeSprintRetro?.submissionProgress.allSubmitted,
          ),
          onOpenActiveSprintRetroFeedback: activeSprintId
            ? () => setIsRetroFeedbackOpen(true)
            : undefined,
          isDailyNoteOpen: isDailyNoteActive,
          onToggleDailyNote: id ? handleToggleDailyNote : undefined,
          isScrumHelpOpen,
          onToggleScrumHelp: id ? handleToggleScrumHelp : undefined,
        }}
      />
      <DailyCheckinGuard projectId={id} sprintId={activeSprintId} />
      {id && (
        <ScrumHelpPanel
          open={isScrumHelpOpen}
          onClose={() => setIsScrumHelpOpen(false)}
        />
      )}
      {id && hasOpenedDailyNote && (
        <DailyNoteFloatingPanel
          key={id}
          projectId={id}
          open={isDailyNoteActive}
          onClose={() => setIsDailyNoteOpen(false)}
        />
      )}
      {id && activeSprintId && (
        <RetroFeedbackModal
          open={isRetroFeedbackOpen}
          onOpenChange={setIsRetroFeedbackOpen}
          projectId={id}
          sprintId={activeSprintId}
        />
      )}
      {id && (
        <GuidanceFloatingWidget
          projectId={id}
          activeSprintId={activeSprintId}
          routeScope={routeContext.scope}
          routeEntityId={routeContext.entityId}
          isScrumHelpOpened={isScrumHelpOpened}
          onOpenDailyNote={handleOpenDailyNote}
          onOpenScrumHelp={handleOpenScrumHelp}
        />
      )}
    </>
  );
};
