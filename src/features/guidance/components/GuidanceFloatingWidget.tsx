import { useState } from "react";
import { useProjectGuidance } from "../hooks";
import { GUIDANCE_SCOPE, type GuidanceScope } from "../types";
import { DetectGuidanceWidget } from "./DetectGuidanceWidget";
import { StarterGuidelineWidget } from "./StarterGuidelineWidget";

type GuidanceFloatingWidgetInnerProps = {
  projectId: string;
  activeSprintId?: string;
  routeScope: GuidanceScope;
  routeEntityId?: string;
  contextLabel?: string;
  isScrumHelpOpened?: boolean;
  onOpenDailyNote?: () => void;
  onOpenScrumHelp?: () => void;
};

const GuidanceFloatingWidgetInner = ({
  projectId,
  activeSprintId,
  routeScope,
  routeEntityId,
  contextLabel,
  isScrumHelpOpened,
  onOpenDailyNote,
  onOpenScrumHelp,
}: GuidanceFloatingWidgetInnerProps) => {
  const [scopeOverride, setScopeOverride] = useState<GuidanceScope | null>(null);

  const effectiveScope = scopeOverride ?? routeScope;
  const effectiveEntityId =
    scopeOverride && scopeOverride !== routeScope ? undefined : routeEntityId;

  const { data, isLoading } = useProjectGuidance(projectId, {
    scope: effectiveScope,
    entityId: effectiveEntityId,
  });

  return (
    <div className="fixed right-5 bottom-5 z-40 flex items-center gap-2.5">
      {data?.starter && !data.starter.dismissed && (
        <StarterGuidelineWidget
          projectId={projectId}
          activeSprintId={activeSprintId}
          starter={data.starter}
          isScrumHelpOpened={isScrumHelpOpened}
          onOpenDailyNote={onOpenDailyNote}
          onOpenScrumHelp={onOpenScrumHelp}
        />
      )}
      <DetectGuidanceWidget
        projectId={projectId}
        activeSprintId={activeSprintId}
        activeScope={effectiveScope}
        contextLabel={
          effectiveScope === routeScope ? contextLabel : undefined
        }
        detect={data?.detect}
        isLoading={isLoading}
        onSelectScope={(nextScope) => {
          setScopeOverride(
            nextScope === routeScope ? null : nextScope,
          );
        }}
      />
    </div>
  );
};

export type GuidanceFloatingWidgetProps = {
  projectId: string;
  activeSprintId?: string;
  routeScope?: GuidanceScope;
  routeEntityId?: string;
  contextLabel?: string;
  isScrumHelpOpened?: boolean;
  onOpenDailyNote?: () => void;
  onOpenScrumHelp?: () => void;
};

export const GuidanceFloatingWidget = ({
  projectId,
  activeSprintId,
  routeScope = GUIDANCE_SCOPE.ALL,
  routeEntityId,
  contextLabel,
  isScrumHelpOpened,
  onOpenDailyNote,
  onOpenScrumHelp,
}: GuidanceFloatingWidgetProps) => {
  if (!projectId) {
    return null;
  }

  return (
    <GuidanceFloatingWidgetInner
      key={`${projectId}:${routeScope}:${routeEntityId ?? ""}`}
      projectId={projectId}
      activeSprintId={activeSprintId}
      routeScope={routeScope}
      routeEntityId={routeEntityId}
      contextLabel={contextLabel}
      isScrumHelpOpened={isScrumHelpOpened}
      onOpenDailyNote={onOpenDailyNote}
      onOpenScrumHelp={onOpenScrumHelp}
    />
  );
};
