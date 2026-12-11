import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  CircleIcon,
  Loader2Icon,
  RocketIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useDismissStarterGuideline } from "../hooks";
import {
  STARTER_STEP,
  type StarterGuidelineResponse,
  type StarterStepKey,
} from "../types";

type StarterGuidelineWidgetProps = {
  projectId: string;
  starter: StarterGuidelineResponse;
};

const getStepActionPath = (
  projectId: string,
  stepKey: string,
): string | null => {
  switch (stepKey as StarterStepKey) {
    case STARTER_STEP.ADD_PBIS:
      return `/projects/${projectId}/pbis`;
    case STARTER_STEP.BREAK_INTO_TASKS:
      return `/projects/${projectId}/tasks`;
    case STARTER_STEP.START_SPRINT:
      return `/projects/${projectId}/sprints`;
    default:
      return null;
  }
};

const RING_RADIUS = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const StarterGuidelineWidget = ({
  projectId,
  starter,
}: StarterGuidelineWidgetProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const dismissMutation = useDismissStarterGuideline(projectId);

  if (!starter.visible) {
    return null;
  }

  const totalSteps = Math.max(starter.totalStepsCount, 1);
  const completedSteps = Math.min(starter.completedStepsCount, totalSteps);
  const remainingSteps = Math.max(totalSteps - completedSteps, 0);
  const progressPercent = Math.round((completedSteps / totalSteps) * 100);
  const dashOffset =
    RING_CIRCUMFERENCE * (1 - completedSteps / totalSteps);

  const nextActiveStepKey = starter.steps.find((step) => !step.completed)?.key;

  const handleDismiss = () => {
    if (dismissMutation.isPending) return;
    dismissMutation.mutate(undefined, {
      onSuccess: () => setOpen(false),
    });
  };

  const handleNavigate = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label={t("guidance.starter.triggerAria", {
              completed: completedSteps,
              total: totalSteps,
            })}
            title={`${t("guidance.starter.title")} (${completedSteps}/${totalSteps})`}
            className="relative size-10 rounded-full border-info/40 bg-surface/95 text-info shadow-lg backdrop-blur-md hover:border-info/60 hover:bg-surface-elevated"
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full -rotate-90"
              viewBox="0 0 36 36"
            >
              <circle
                cx="18"
                cy="18"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="2"
              />
              <circle
                cx="18"
                cy="18"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            </svg>
            <RocketIcon className="size-4" />
            {remainingSteps > 0 && (
              <Badge
                variant="default"
                className="pointer-events-none absolute -top-1.5 -right-1.5 h-[18px] min-w-[18px] bg-info px-1 font-mono text-[10px] font-semibold text-info-foreground shadow-sm"
              >
                {remainingSteps}
              </Badge>
            )}
          </Button>
        }
      />

      <PopoverContent
        side="top"
        align="end"
        sideOffset={10}
        className="w-[340px] max-w-[calc(100vw-2.5rem)] space-y-3 p-3.5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            <RocketIcon className="size-4 text-info" />
            <span className="text-[13px] font-semibold text-foreground">
              {t("guidance.starter.title")}
            </span>
            <Badge
              variant="secondary"
              className="border border-info/25 bg-info/10 font-mono text-[10px] text-info"
            >
              {completedSteps} / {totalSteps}
            </Badge>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={dismissMutation.isPending}
            onClick={handleDismiss}
            title={t("guidance.starter.dismissTitle")}
            className="text-muted-foreground hover:text-foreground"
          >
            {dismissMutation.isPending && (
              <Loader2Icon className="size-3 animate-spin" />
            )}
            <span>{t("guidance.starter.dismiss")}</span>
          </Button>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full bg-info transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="font-mono text-[10px] text-info tabular-nums">
            {progressPercent}%
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          {starter.steps.map((step) => {
            const isActiveNext =
              !step.completed && step.key === nextActiveStepKey;
            const actionPath = getStepActionPath(projectId, step.key);

            return (
              <div
                key={step.key}
                className={cn(
                  "rounded-lg border px-2.5 py-2 transition-colors",
                  step.completed
                    ? "border-border/60 bg-surface-elevated/40"
                    : isActiveNext
                      ? "border-accent/40 bg-accent/5"
                      : "border-border/50 bg-surface-elevated/20",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {step.completed ? (
                      <CheckCircle2Icon className="size-4 shrink-0 text-success" />
                    ) : isActiveNext ? (
                      <CircleDotIcon className="size-4 shrink-0 text-info" />
                    ) : (
                      <CircleIcon className="size-4 shrink-0 text-muted-foreground" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={cn(
                          "text-xs font-medium",
                          step.completed
                            ? "text-muted-foreground line-through"
                            : isActiveNext
                              ? "font-semibold text-foreground"
                              : "text-foreground-secondary",
                        )}
                      >
                        {t(`guidance.starter.steps.${step.key}.title`, {
                          defaultValue: step.title,
                        })}
                      </div>
                      {!step.completed && (
                        <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                          {t(`guidance.starter.steps.${step.key}.description`, {
                            defaultValue: step.description,
                          })}
                        </p>
                      )}
                    </div>
                  </div>

                  {isActiveNext && actionPath && (
                    <Button
                      type="button"
                      size="xs"
                      variant="secondary"
                      onClick={() => handleNavigate(actionPath)}
                      className="shrink-0 border border-accent/30 bg-accent/15 text-info hover:bg-accent/25"
                    >
                      <span>
                        {t(`guidance.starter.steps.${step.key}.action`, {
                          defaultValue: t("guidance.starter.defaultAction"),
                        })}
                      </span>
                      <ArrowRightIcon className="size-3" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
};
