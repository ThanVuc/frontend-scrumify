import { useTranslation } from "react-i18next";
import { CheckCircle2Icon } from "lucide-react";
import { Link } from "react-router-dom";
import { ApiErrorState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { useSprintRetrospective } from "../hooks";
import { RETRO_STATUS } from "../types";
import { MemberReflectionForm } from "./MemberReflectionForm";

type RetroFeedbackModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  sprintId: string;
};

export const RetroFeedbackModal = ({
  open,
  onOpenChange,
  projectId,
  sprintId,
}: RetroFeedbackModalProps) => {
  const { t } = useTranslation();
  const { data, isLoading, isError, error, refetch } = useSprintRetrospective(
    open ? projectId : undefined,
    open ? sprintId : undefined,
  );

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const isCompleted = data?.status === RETRO_STATUS.COMPLETED;
  const statusLabel = data
    ? t(`retrospective.status.${data.status}`, {
        defaultValue: data.status,
      })
    : "";

  const submissionProgress = data?.submissionProgress;
  const progressPct =
    submissionProgress && submissionProgress.totalMembersCount > 0
      ? Math.min(
          100,
          Math.round(
            (submissionProgress.submittedCount /
              submissionProgress.totalMembersCount) *
              100,
          ),
        )
      : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90vh] w-full max-w-[680px] overflow-y-auto border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-[680px]"
      >
        {isLoading && (
          <div className="space-y-4 rounded-2xl border border-border bg-modal p-6 shadow-2xl">
            <Skeleton className="h-6 w-40 rounded-full bg-white/[0.06]" />
            <Skeleton className="h-8 w-64 rounded-lg bg-white/[0.06]" />
            <Skeleton className="h-32 w-full rounded-xl bg-white/[0.06]" />
            <Skeleton className="h-32 w-full rounded-xl bg-white/[0.06]" />
          </div>
        )}

        {!isLoading && (isError || !data) && (
          <div className="rounded-2xl border border-border bg-modal p-6 shadow-2xl">
            <ApiErrorState
              title={t("retrospective.loadErrorTitle")}
              errorCode={errorCode}
              onRetry={() => refetch()}
            />
          </div>
        )}

        {!isLoading &&
          !isError &&
          data &&
          !isCompleted &&
          !data.hasCurrentUserSubmitted && (
            <MemberReflectionForm
              projectId={projectId}
              sprintId={sprintId}
              sprintName={data.sprintName}
              statusLabel={statusLabel}
              onSuccess={() => onOpenChange(false)}
            />
          )}

        {!isLoading &&
          !isError &&
          data &&
          (isCompleted || data.hasCurrentUserSubmitted) && (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-modal p-8 text-center shadow-2xl">
              <div className="flex size-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <CheckCircle2Icon className="size-5" />
              </div>

              <div className="max-w-md space-y-1.5">
                <h2 className="text-base font-semibold text-foreground">
                  {isCompleted
                    ? t("retrospective.form.alreadySubmittedTitle")
                    : t("retrospective.waitingTeam.title")}
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {submissionProgress
                    ? t("retrospective.waitingTeam.description", {
                        submitted: submissionProgress.submittedCount,
                        total: submissionProgress.totalMembersCount,
                      })
                    : t("retrospective.form.alreadySubmittedDescription")}
                </p>
              </div>

              {submissionProgress && (
                <div className="flex w-full max-w-xs items-center gap-2.5">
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
              )}

              <div className="mt-2 flex items-center justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  {t("common.close")}
                </Button>
                <Link
                  to={`/projects/${projectId}/sprints/${sprintId}/retrospective`}
                  onClick={() => onOpenChange(false)}
                  className="inline-flex h-8 items-center justify-center rounded-lg bg-accent px-3 text-xs font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
                >
                  {t("retrospective.form.viewRetrospective")}
                </Link>
              </div>
            </div>
          )}
      </DialogContent>
    </Dialog>
  );
};
