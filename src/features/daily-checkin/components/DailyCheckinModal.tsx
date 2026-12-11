import { useState } from "react";
import { useTranslation } from "react-i18next";
import { isValid, parse } from "date-fns";
import {
  CalendarIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  ClipboardCheckIcon,
  Loader2Icon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { useAuth } from "@/shared/hooks/useAuth";
import { ApiError } from "@/shared/types/error";
import { useCompleteDailyCheckin } from "../hooks";
import { markDailyCheckinCompletedInSession } from "../services/dailyCheckinSession";
import {
  NO_WORKLOG_REASON,
  type CompleteDailyCheckinRequest,
  type DailyCheckinTaskUpdateItem,
  type DailyCheckinTodayResponse,
  type NoWorklogReason,
} from "../types";
import { DailyCheckinCompleteView } from "./DailyCheckinCompleteView";
import { DailyCheckinReasonSelector } from "./DailyCheckinReasonSelector";
import { DailyCheckinTaskRow } from "./DailyCheckinTaskRow";

const formatTargetDate = (value: string, locale: string): string => {
  const parsed = parse(value, "yyyy-MM-dd", new Date());
  if (!isValid(parsed)) {
    return value;
  }
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
};

type DailyCheckinModalProps = {
  open: boolean;
  projectId: string;
  sprintId: string;
  data: DailyCheckinTodayResponse;
  isCompletedView: boolean;
  onCompleted: () => void;
  onContinue: () => void;
};

export const DailyCheckinModal = ({
  open,
  projectId,
  sprintId,
  data,
  isCompletedView,
  onCompleted,
  onContinue,
}: DailyCheckinModalProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const { user } = useAuth();
  const completeMutation = useCompleteDailyCheckin(projectId, sprintId);

  const visibleTasks = data.assignedTasks;

  const firstUnloggedTask = visibleTasks.find((task) => !task.hasWorklog);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(
    firstUnloggedTask?.id ?? null,
  );
  const [stagedUpdates, setStagedUpdates] = useState<
    Record<string, DailyCheckinTaskUpdateItem>
  >({});
  const [selectedReason, setSelectedReason] = useState<NoWorklogReason | null>(
    null,
  );
  const [customReason, setCustomReason] = useState("");

  const formattedTargetDate = formatTargetDate(data.targetDate, locale);
  const displayName = user?.username ?? "";
  const initials = displayName.slice(0, 2).toUpperCase() || "?";

  let effectiveLoggedTasksCount = 0;
  let effectiveTotalLoggedHours = 0;
  for (const task of visibleTasks) {
    const staged = stagedUpdates[task.id];
    const hours = task.loggedHours + (staged?.timeHours ?? 0);
    if (hours > 0 || task.hasWorklog) {
      effectiveLoggedTasksCount += 1;
    }
    effectiveTotalLoggedHours += hours;
  }

  let stagedTotalHours = 0;
  for (const staged of Object.values(stagedUpdates)) {
    stagedTotalHours += staged.timeHours ?? 0;
  }

  const hasVisibleTasks = visibleTasks.length > 0;
  const hasAnyGlobalTasks = data.assignedTasks.length > 0;
  const hasAnyLoggedWork =
    data.summary.totalLoggedHours > 0 ||
    stagedTotalHours > 0 ||
    data.assignedTasks.some((task) => task.hasWorklog);
  const needsReason = hasAnyGlobalTasks && !hasAnyLoggedWork;
  const isOtherSelected = selectedReason === NO_WORKLOG_REASON.OTHER;
  const isReasonValid = Boolean(
    selectedReason && (!isOtherSelected || customReason.trim().length > 0),
  );
  const canComplete = !hasAnyGlobalTasks || hasAnyLoggedWork || isReasonValid;

  const handleStageUpdate = (
    taskId: string,
    update: DailyCheckinTaskUpdateItem,
  ) => {
    setStagedUpdates((prev) => ({
      ...prev,
      [taskId]: update,
    }));
  };

  const handleClearUpdate = (taskId: string) => {
    setStagedUpdates((prev) => {
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!canComplete || completeMutation.isPending) return;

    const taskUpdatesList = Object.values(stagedUpdates);
    const payload: CompleteDailyCheckinRequest = {
      ...(taskUpdatesList.length > 0 ? { taskUpdates: taskUpdatesList } : {}),
      ...(needsReason && selectedReason
        ? {
            noWorklogReason: selectedReason,
            ...(isOtherSelected ? { customReason: customReason.trim() } : {}),
          }
        : {}),
    };

    try {
      await completeMutation.mutateAsync(payload);
      onCompleted();
    } catch (err) {
      if (
        err instanceof ApiError &&
        err.code === "daily_checkin.checkin.already_completed"
      ) {
        markDailyCheckinCompletedInSession(
          user?.id,
          sprintId,
          data.checkinDate,
        );
        onCompleted();
      }
    }
  };

  const errorCode =
    completeMutation.error instanceof ApiError
      ? completeMutation.error.code
      : completeMutation.error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const errorMessage =
    completeMutation.error instanceof ApiError &&
    completeMutation.error.message &&
    completeMutation.error.message !== errorCode
      ? completeMutation.error.message
      : null;

  const footerHint = !needsReason
    ? hasAnyGlobalTasks
      ? t("dailyCheckin.footer.ready")
      : t("dailyCheckin.footer.noReasonRequired")
    : isOtherSelected && !customReason.trim()
      ? t("dailyCheckin.footer.enterOtherReason")
      : !selectedReason
        ? t("dailyCheckin.footer.selectReasonHint")
        : t("dailyCheckin.footer.ready");

  const isReadyTone = !hasAnyGlobalTasks || hasAnyLoggedWork || isReasonValid;

  return (
    <Dialog
      open={open}
      disablePointerDismissal={!isCompletedView}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && isCompletedView) {
          onContinue();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={
          isCompletedView
            ? "gap-0 overflow-hidden rounded-xl border border-border bg-modal p-0 shadow-2xl ring-0 sm:max-w-md"
            : "flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-xl border border-border bg-modal p-0 shadow-2xl ring-0 sm:max-w-3xl"
        }
      >
        {isCompletedView ? (
          <DailyCheckinCompleteView
            formattedTargetDate={formattedTargetDate}
            onContinue={onContinue}
          />
        ) : (
          <>
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-info">
                  {t("dailyCheckin.header.eyebrow")}
                </span>
                <span className="text-border">•</span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                  <CalendarIcon className="size-3" />
                  <span>
                    {t("dailyCheckin.header.yesterdayDate", {
                      date: formattedTargetDate,
                    })}
                  </span>
                </span>
              </div>

              {displayName && (
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="flex size-5 items-center justify-center rounded-md border border-border bg-surface-elevated text-[10px] font-semibold text-sky-400">
                    {initials}
                  </span>
                  <span>{displayName}</span>
                </div>
              )}
            </header>

            {completeMutation.isError && (
              <div className="px-6 pt-4">
                <Alert variant="destructive">
                  <CircleAlertIcon />
                  <AlertTitle>{t("dailyCheckin.errorTitle")}</AlertTitle>
                  <AlertDescription>
                    {errorMessage && <p>{errorMessage}</p>}
                    <p>
                      {t("projects.errorCodeLabel")}{" "}
                      <span className="break-all font-mono font-medium">
                        {errorCode}
                      </span>
                    </p>
                  </AlertDescription>
                </Alert>
              </div>
            )}

            <section className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {!hasVisibleTasks ? (
                <>
                  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface px-6 py-10 text-center">
                    <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface-elevated text-muted-foreground">
                      <ClipboardCheckIcon className="size-5" />
                    </div>
                    <div className="flex max-w-sm flex-col gap-1">
                      <h2 className="text-sm font-semibold text-foreground">
                        {t("dailyCheckin.empty.title")}
                      </h2>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {t("dailyCheckin.empty.description")}
                      </p>
                    </div>
                  </div>
                  {needsReason && (
                    <DailyCheckinReasonSelector
                      selectedReason={selectedReason}
                      customReason={customReason}
                      onSelectReason={setSelectedReason}
                      onCustomReasonChange={setCustomReason}
                    />
                  )}
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex shrink-0 items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h2 className="text-xs font-semibold text-foreground">
                          {t("dailyCheckin.tasks.title")}
                        </h2>
                        <span className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                          {visibleTasks.length}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
                        <span
                          className={
                            effectiveLoggedTasksCount > 0
                              ? "text-emerald-400"
                              : "text-muted-foreground"
                          }
                        >
                          {t("dailyCheckin.tasks.loggedCount", {
                            count: effectiveLoggedTasksCount,
                          })}
                        </span>
                        <span className="text-border">·</span>
                        <span>
                          {t("dailyCheckin.tasks.totalHours", {
                            hours: effectiveTotalLoggedHours.toFixed(1),
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                      {visibleTasks.map((task) => (
                        <DailyCheckinTaskRow
                          key={task.id}
                          task={task}
                          targetDate={data.targetDate}
                          checkinDate={data.checkinDate}
                          stagedUpdate={stagedUpdates[task.id]}
                          isExpanded={expandedTaskId === task.id}
                          locale={locale}
                          onToggleExpand={() =>
                            setExpandedTaskId((prev) =>
                              prev === task.id ? null : task.id,
                            )
                          }
                          onStageUpdate={handleStageUpdate}
                          onClearUpdate={handleClearUpdate}
                        />
                      ))}
                    </div>
                  </div>

                  {needsReason ? (
                    <DailyCheckinReasonSelector
                      selectedReason={selectedReason}
                      customReason={customReason}
                      onSelectReason={setSelectedReason}
                      onCustomReasonChange={setCustomReason}
                    />
                  ) : (
                    <p className="text-[11px] text-muted-foreground">
                      {t("dailyCheckin.tasks.partialReminder")}
                    </p>
                  )}
                </>
              )}
            </section>

            <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-border bg-surface px-6 py-3.5">
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                {isReadyTone ? (
                  <CheckCircle2Icon className="size-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-muted-foreground"
                  />
                )}
                <span>{footerHint}</span>
              </span>

              <Button
                type="button"
                disabled={!canComplete || completeMutation.isPending}
                onClick={handleSubmit}
                className="h-8 gap-1.5 rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover disabled:opacity-40"
              >
                {completeMutation.isPending && (
                  <Loader2Icon className="size-3.5 animate-spin" />
                )}
                <span>{t("dailyCheckin.footer.submit")}</span>
              </Button>
            </footer>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
