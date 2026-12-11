import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  BarChart3Icon,
  CheckCircle2Icon,
  ClockIcon,
  FlagIcon,
  GaugeIcon,
  LightbulbIcon,
  ListChecksIcon,
  TimerOffIcon,
  UserXIcon,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  GUIDANCE_RULE_CODE,
  GUIDANCE_SCOPE,
  GUIDANCE_TARGET_TYPE,
  type DetectGuidanceResponse,
  type GuidanceRecommendationResponse,
  type GuidanceRuleCode,
  type GuidanceScope,
  type GuidanceTargetType,
} from "../types";

type DetectGuidanceWidgetProps = {
  projectId: string;
  activeSprintId?: string;
  activeScope: GuidanceScope;
  contextLabel?: string;
  detect?: DetectGuidanceResponse;
  isLoading: boolean;
  onSelectScope: (scope: GuidanceScope) => void;
};

const SCOPE_OPTIONS: readonly GuidanceScope[] = [
  GUIDANCE_SCOPE.ALL,
  GUIDANCE_SCOPE.SPRINT,
  GUIDANCE_SCOPE.PBI,
  GUIDANCE_SCOPE.TASK,
];

const RULE_ICON_MAP: Record<GuidanceRuleCode, LucideIcon> = {
  [GUIDANCE_RULE_CODE.PBI_MISSING_STORY_POINTS]: GaugeIcon,
  [GUIDANCE_RULE_CODE.PBI_NO_CHILD_TASKS]: ListChecksIcon,
  [GUIDANCE_RULE_CODE.TASK_MISSING_ASSIGNEE]: UserXIcon,
  [GUIDANCE_RULE_CODE.TASK_MISSING_ESTIMATE]: TimerOffIcon,
  [GUIDANCE_RULE_CODE.TASK_HOURS_EXCEED_ESTIMATE]: ClockIcon,
  [GUIDANCE_RULE_CODE.SPRINT_MISSING_GOAL]: FlagIcon,
  [GUIDANCE_RULE_CODE.SPRINT_UNESTIMATED_PBIS]: BarChart3Icon,
};

const getRecommendationPath = (
  projectId: string,
  item: GuidanceRecommendationResponse,
  activeSprintId?: string,
): string => {
  switch (item.targetType as GuidanceTargetType) {
    case GUIDANCE_TARGET_TYPE.PBI:
      return `/projects/${projectId}/pbis/${item.targetId}`;
    case GUIDANCE_TARGET_TYPE.TASK:
      return `/projects/${projectId}/tasks/${item.targetId}`;
    case GUIDANCE_TARGET_TYPE.SPRINT:
      return activeSprintId && item.targetId === activeSprintId
        ? `/projects/${projectId}/sprints/active`
        : `/projects/${projectId}/sprints`;
    default:
      return `/projects/${projectId}`;
  }
};

export const DetectGuidanceWidget = ({
  projectId,
  activeSprintId,
  activeScope,
  contextLabel,
  detect,
  isLoading,
  onSelectScope,
}: DetectGuidanceWidgetProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const warningsCount = detect?.activeWarningsCount ?? 0;
  const isHealthy = detect ? detect.healthy : true;

  const handleNavigate = (item: GuidanceRecommendationResponse) => {
    setOpen(false);
    navigate(getRecommendationPath(projectId, item, activeSprintId));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label={
              isHealthy
                ? t("guidance.detect.triggerHealthyAria")
                : t("guidance.detect.triggerWarningsAria", {
                    count: warningsCount,
                  })
            }
            title={
              isHealthy
                ? t("guidance.detect.healthyTitle")
                : `${t("guidance.detect.title")} (${warningsCount})`
            }
            className={cn(
              "relative size-10 rounded-full bg-surface/95 shadow-lg backdrop-blur-md hover:bg-surface-elevated",
              isHealthy
                ? "border-success/40 text-success hover:border-success/60"
                : "border-warning/45 text-warning hover:border-warning/70",
            )}
          >
            {isHealthy ? (
              <CheckCircle2Icon className="size-4" />
            ) : (
              <LightbulbIcon className="size-4" />
            )}
            {!isHealthy && warningsCount > 0 && (
              <Badge
                variant="default"
                className="pointer-events-none absolute -top-1.5 -right-1.5 h-[18px] min-w-[18px] bg-warning px-1 font-mono text-[10px] font-semibold text-warning-foreground shadow-sm"
              >
                {warningsCount}
              </Badge>
            )}
          </Button>
        }
      />

      <PopoverContent
        side="top"
        align="end"
        sideOffset={10}
        className="w-[360px] max-w-[calc(100vw-2.5rem)] space-y-3 p-3.5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            {isHealthy ? (
              <CheckCircle2Icon className="size-4 text-success" />
            ) : (
              <LightbulbIcon className="size-4 text-warning" />
            )}
            <span className="text-[13px] font-semibold text-foreground">
              {t("guidance.detect.title")}
            </span>
            <Badge
              variant="secondary"
              className={cn(
                "border font-mono text-[10px]",
                isHealthy
                  ? "border-success/25 bg-success/10 text-success"
                  : "border-warning/25 bg-warning/10 text-warning",
              )}
            >
              {warningsCount}
            </Badge>
          </div>
          <Badge
            variant="outline"
            className="max-w-[140px] truncate font-mono text-[10px] text-muted-foreground"
          >
            {contextLabel ??
              t("guidance.detect.contextLabel", { scope: activeScope })}
          </Badge>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {SCOPE_OPTIONS.map((scope) => {
            const isSelected = activeScope === scope;
            return (
              <Button
                key={scope}
                type="button"
                size="xs"
                variant={isSelected ? "secondary" : "ghost"}
                onClick={() => onSelectScope(scope)}
                className={cn(
                  "font-mono text-[11px]",
                  isSelected
                    ? "border border-accent/40 bg-accent/15 text-info"
                    : "border border-border/70 text-muted-foreground hover:text-foreground",
                )}
              >
                {t(`guidance.detect.scopes.${scope}`)}
              </Button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="space-y-2 py-1">
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        ) : isHealthy || !detect || detect.items.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 rounded-lg border border-success/25 bg-success/5 px-4 py-5 text-center">
            <CheckCircle2Icon className="size-5 text-success" />
            <p className="text-xs font-medium text-foreground">
              {t("guidance.detect.healthyTitle")}
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              {t("guidance.detect.healthyDescription")}
            </p>
          </div>
        ) : (
          <div className="max-h-[340px] space-y-2 overflow-y-auto pr-0.5">
            {detect.items.map((item) => {
              const Icon =
                RULE_ICON_MAP[item.ruleCode as GuidanceRuleCode] ??
                LightbulbIcon;

              return (
                <div
                  key={`${item.ruleCode}:${item.targetId}`}
                  className="space-y-2 rounded-lg border border-warning/25 bg-warning/5 p-2.5"
                >
                  <div className="flex items-start gap-2">
                    <Icon className="mt-0.5 size-4 shrink-0 text-warning" />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-xs font-medium text-foreground">
                        {t(`guidance.detect.rules.${item.ruleCode}.title`, {
                          defaultValue: item.title,
                        })}
                      </div>
                      <p className="text-[11px] leading-snug text-muted-foreground">
                        {t(
                          `guidance.detect.rules.${item.ruleCode}.description`,
                          {
                            defaultValue: item.title,
                          },
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pl-6">
                    <button
                      type="button"
                      onClick={() => handleNavigate(item)}
                      className="flex min-w-0 items-center gap-1.5 text-left text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Badge
                        variant="outline"
                        className="shrink-0 px-1.5 py-0 font-mono text-[10px]"
                      >
                        {t(`guidance.detect.targetTypes.${item.targetType}`, {
                          defaultValue: item.targetType,
                        })}
                      </Badge>
                      {item.targetCode && (
                        <span className="shrink-0 font-mono text-foreground-secondary">
                          {item.targetCode}
                        </span>
                      )}
                      <span className="truncate">{item.targetTitle}</span>
                    </button>

                    <Button
                      type="button"
                      size="xs"
                      variant="secondary"
                      onClick={() => handleNavigate(item)}
                      className="shrink-0 border border-warning/30 bg-warning/10 text-warning hover:bg-warning/20"
                    >
                      <span>
                        {t(`guidance.detect.rules.${item.ruleCode}.action`, {
                          defaultValue: t("guidance.detect.defaultAction"),
                        })}
                      </span>
                      <ArrowRightIcon className="size-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
