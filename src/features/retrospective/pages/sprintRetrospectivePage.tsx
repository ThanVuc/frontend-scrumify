import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckCircle2Icon,
  ClipboardCheckIcon,
  ClockIcon,
  SparklesIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { ApiErrorState } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useAuth } from "@/shared/hooks/useAuth";
import { ApiError } from "@/shared/types/error";
import type { ProjectOutletContext } from "@/shared/types/projectContext";
import {
  MemberReflectionForm,
  RetrospectiveWizard,
} from "../components";
import { useSprintRetrospective } from "../hooks";
import {
  clearRetrospectiveSkipped,
  isRetrospectiveSkipped,
  markRetrospectiveSkipped,
} from "../services/retrospectiveSkipStorage";
import { ACTION_ITEM_STATUS, RETRO_STATUS } from "../types";

export const SprintRetrospectivePage = () => {
  const { t } = useTranslation();
  const { id, sprintId } = useParams<{ id: string; sprintId: string }>();
  const projectId = id ?? "";
  const resolvedSprintId = sprintId ?? "";
  const { project } = useOutletContext<ProjectOutletContext>();
  const { user } = useAuth();

  const { data, isLoading, isError, error, refetch } = useSprintRetrospective(
    projectId,
    resolvedSprintId,
  );

  const [wizardStarted, setWizardStarted] = useState(false);
  const [skipped, setSkipped] = useState(() =>
    isRetrospectiveSkipped(resolvedSprintId),
  );

  const isOwner = Boolean(
    project?.members.some(
      (member) =>
        member.userId === user?.id && member.role.toUpperCase() === "OWNER",
    ),
  );

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <Skeleton className="h-16 rounded-xl bg-white/[0.06]" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-xl bg-white/[0.06]" />
          <Skeleton className="h-64 rounded-xl bg-white/[0.06]" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-5xl">
        <ApiErrorState
          title={t("retrospective.loadErrorTitle")}
          errorCode={errorCode}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { submissionProgress } = data;
  const progressPct =
    submissionProgress.totalMembersCount > 0
      ? Math.min(
          100,
          Math.round(
            (submissionProgress.submittedCount /
              submissionProgress.totalMembersCount) *
              100,
          ),
        )
      : 0;

  const isCompleted = data.status === RETRO_STATUS.COMPLETED;
  const statusLabel = t(`retrospective.status.${data.status}`, {
    defaultValue: data.status,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {t("retrospective.pageTitle", { sprintName: data.sprintName })}
            </h1>
            <Badge
              variant="outline"
              className={cn(
                "font-mono text-[10px] uppercase tracking-wider",
                isCompleted
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                  : "border-sky-500/30 bg-sky-500/10 text-sky-400",
              )}
            >
              {statusLabel}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <UsersIcon className="size-3.5" />
              <span>
                {t("retrospective.submissionProgress", {
                  submitted: submissionProgress.submittedCount,
                  total: submissionProgress.totalMembersCount,
                })}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/projects/${projectId}/retrospective/action-items`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
          >
            <ClipboardCheckIcon className="size-3.5 text-info" />
            <span>{t("retrospective.viewActionItems")}</span>
          </Link>
          <Link
            to={`/projects/${projectId}/sprints`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>{t("retrospective.backToSprints")}</span>
          </Link>
        </div>
      </div>

      {!isCompleted && !data.hasCurrentUserSubmitted && (
        <MemberReflectionForm
          projectId={projectId}
          sprintId={resolvedSprintId}
          sprintName={data.sprintName}
          statusLabel={statusLabel}
        />
      )}

      {!isCompleted &&
        data.hasCurrentUserSubmitted &&
        !submissionProgress.allSubmitted && (
          <Card className="mx-auto max-w-lg rounded-2xl border border-border bg-modal py-0 shadow-xl ring-0">
            <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface-elevated text-info">
                <ClockIcon className="size-5" />
              </div>
              <div className="max-w-md space-y-1">
                <h2 className="text-sm font-semibold text-foreground">
                  {t("retrospective.waitingTeam.title")}
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t("retrospective.waitingTeam.description", {
                    submitted: submissionProgress.submittedCount,
                    total: submissionProgress.totalMembersCount,
                  })}
                </p>
              </div>
              <div className="mt-1 flex w-full max-w-xs items-center gap-2.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    className="h-full rounded-full bg-info transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] text-info tabular-nums">
                  {progressPct}%
                </span>
              </div>
            </CardContent>
          </Card>
        )}

      {!isCompleted && submissionProgress.allSubmitted && !isOwner && (
        <Card className="mx-auto max-w-lg rounded-2xl border border-border bg-modal py-0 shadow-xl ring-0">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2Icon className="size-5" />
            </div>
            <div className="max-w-md space-y-1">
              <h2 className="text-sm font-semibold text-foreground">
                {t("retrospective.waitingOwner.title")}
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t("retrospective.waitingOwner.description")}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {!isCompleted &&
        submissionProgress.allSubmitted &&
        isOwner &&
        !wizardStarted && (
          <div className="mx-auto flex w-full max-w-[480px] flex-col overflow-hidden rounded-2xl border border-border bg-modal shadow-2xl">
            <div className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                  <CheckCircle2Icon className="size-3.5" />
                  <span>
                    {t("retrospective.gate.allReflectionsSubmitted", {
                      submitted: submissionProgress.submittedCount,
                      total: submissionProgress.totalMembersCount,
                    })}
                  </span>
                </span>
                <span className="inline-flex items-center rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {data.sprintName} · {statusLabel}
                </span>
              </div>

              <div className="space-y-1.5 pt-1">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {skipped
                    ? t("retrospective.gate.skippedTitle")
                    : t("retrospective.gate.startRetroQuestion", {
                        sprintName: data.sprintName,
                      })}
                </h2>
                <p className="text-[13px] leading-relaxed text-muted-foreground">
                  {skipped
                    ? t("retrospective.gate.skippedDescription")
                    : t("retrospective.gate.readyDescription", {
                        count: submissionProgress.totalMembersCount,
                      })}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-border bg-surface-inset/70 px-6 py-4">
              {!skipped && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    markRetrospectiveSkipped(resolvedSprintId);
                    setSkipped(true);
                  }}
                  className="h-auto rounded-full border-border bg-surface-elevated px-4 py-2 text-[13px] font-medium text-foreground hover:bg-white/[0.08]"
                >
                  {t("retrospective.gate.skipForThisSprint")}
                </Button>
              )}
              <Button
                type="button"
                onClick={() => {
                  clearRetrospectiveSkipped(resolvedSprintId);
                  setSkipped(false);
                  setWizardStarted(true);
                }}
                className="inline-flex h-auto items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[13px] font-medium text-accent-foreground shadow-sm hover:bg-accent-hover"
              >
                <span>
                  {skipped
                    ? t("retrospective.gate.resumeButton")
                    : t("retrospective.gate.yesStartRetro")}
                </span>
                <ArrowRightIcon className="size-3.5" />
              </Button>
            </div>
          </div>
        )}

      {!isCompleted &&
        submissionProgress.allSubmitted &&
        isOwner &&
        wizardStarted && (
          <RetrospectiveWizard
            key={data.id}
            projectId={projectId}
            retrospective={data}
            members={project?.members ?? []}
            onCancel={() => setWizardStarted(false)}
          />
        )}

      {isCompleted && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="rounded-2xl border border-border bg-surface py-0 shadow-none ring-0">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 pb-2.5">
                <div className="flex items-center gap-2">
                  <SparklesIcon className="size-4 text-emerald-400" />
                  <h2 className="text-sm font-semibold text-foreground">
                    {t("retrospective.wizard.wentWellColumnTitle")}
                  </h2>
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
                  {data.wentWellItems.length}
                </span>
              </div>

              {data.wentWellItems.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  {t("retrospective.wizard.emptyWentWell")}
                </p>
              ) : (
                <div className="space-y-2">
                  {data.wentWellItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-border bg-surface-inset px-3 py-2.5 text-[13px] leading-relaxed text-foreground"
                    >
                      {item.content}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-border bg-surface py-0 shadow-none ring-0">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 pb-2.5">
                <div className="flex items-center gap-2">
                  <AlertTriangleIcon className="size-4 text-amber-400" />
                  <h2 className="text-sm font-semibold text-foreground">
                    {t("retrospective.wizard.needsImprovementColumnTitle")}
                  </h2>
                </div>
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                  {data.needsImprovementItems.length}
                </span>
              </div>

              {data.needsImprovementItems.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  {t("retrospective.wizard.emptyNeedsImprovement")}
                </p>
              ) : (
                <div className="space-y-3">
                  {data.needsImprovementItems.map((item) => (
                    <div
                      key={item.id}
                      className="space-y-2.5 rounded-xl border border-border bg-surface-inset p-3 text-xs"
                    >
                      <p className="text-[13px] font-medium leading-snug text-foreground">
                        {item.content}
                      </p>
                      {item.actionItems.length > 0 && (
                        <div className="ml-1 space-y-1.5 border-l border-border pl-4">
                          {item.actionItems.map((actionItem) => {
                            const isDone =
                              actionItem.status === ACTION_ITEM_STATUS.DONE;
                            return (
                              <div
                                key={actionItem.id}
                                className="flex items-start justify-between gap-2 rounded-lg border border-border bg-surface px-2.5 py-2"
                              >
                                <div className="min-w-0 space-y-1">
                                  <p
                                    className={cn(
                                      "font-medium",
                                      isDone
                                        ? "text-muted-foreground line-through"
                                        : "text-foreground",
                                    )}
                                  >
                                    {actionItem.title}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                    <span className="inline-flex items-center gap-1">
                                      <UserIcon className="size-3" />
                                      <span>{actionItem.assignee.name}</span>
                                    </span>
                                    {actionItem.dueDate && (
                                      <span className="inline-flex items-center gap-1 font-mono">
                                        <CalendarIcon className="size-3" />
                                        <span>{actionItem.dueDate}</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "shrink-0 px-1.5 py-0 font-mono text-[10px]",
                                    isDone
                                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                      : "border-amber-500/30 bg-amber-500/10 text-amber-300",
                                  )}
                                >
                                  {actionItem.status}
                                </Badge>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
