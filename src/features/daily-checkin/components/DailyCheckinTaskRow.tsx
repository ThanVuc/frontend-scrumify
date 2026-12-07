import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle2Icon, ChevronDownIcon } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  DAILY_CHECKIN_TASK_STATUS,
  type DailyCheckinTaskItem,
  type DailyCheckinTaskStatus,
  type DailyCheckinTaskUpdateItem,
} from "../types";

const TASK_STATUS_OPTIONS: readonly DailyCheckinTaskStatus[] = [
  DAILY_CHECKIN_TASK_STATUS.TODO,
  DAILY_CHECKIN_TASK_STATUS.INPROGRESS,
  DAILY_CHECKIN_TASK_STATUS.INREVIEW,
  DAILY_CHECKIN_TASK_STATUS.DONE,
];

const STATUS_DOT_CLASS: Record<DailyCheckinTaskStatus, string> = {
  [DAILY_CHECKIN_TASK_STATUS.TODO]: "bg-muted-foreground",
  [DAILY_CHECKIN_TASK_STATUS.INPROGRESS]: "bg-sky-400",
  [DAILY_CHECKIN_TASK_STATUS.INREVIEW]: "bg-indigo-300",
  [DAILY_CHECKIN_TASK_STATUS.DONE]: "bg-emerald-400",
};

const normalizeStatus = (value: string): DailyCheckinTaskStatus => {
  const upper = value.trim().toUpperCase();
  if (upper === DAILY_CHECKIN_TASK_STATUS.INPROGRESS) {
    return DAILY_CHECKIN_TASK_STATUS.INPROGRESS;
  }
  if (upper === DAILY_CHECKIN_TASK_STATUS.INREVIEW) {
    return DAILY_CHECKIN_TASK_STATUS.INREVIEW;
  }
  if (upper === DAILY_CHECKIN_TASK_STATUS.DONE) {
    return DAILY_CHECKIN_TASK_STATUS.DONE;
  }
  return DAILY_CHECKIN_TASK_STATUS.TODO;
};

type DailyCheckinTaskRowProps = {
  task: DailyCheckinTaskItem;
  targetDate: string;
  checkinDate: string;
  stagedUpdate?: DailyCheckinTaskUpdateItem;
  isExpanded: boolean;
  locale: string;
  onToggleExpand: () => void;
  onStageUpdate: (taskId: string, update: DailyCheckinTaskUpdateItem) => void;
  onClearUpdate: (taskId: string) => void;
};

export const DailyCheckinTaskRow = ({
  task,
  targetDate,
  checkinDate,
  stagedUpdate,
  isExpanded,
  locale,
  onToggleExpand,
  onStageUpdate,
  onClearUpdate,
}: DailyCheckinTaskRowProps) => {
  const { t } = useTranslation();

  const initialStatus = normalizeStatus(stagedUpdate?.status ?? task.status);
  const [statusDraft, setStatusDraft] =
    useState<DailyCheckinTaskStatus>(initialStatus);
  const [hoursDraft, setHoursDraft] = useState(
    stagedUpdate?.timeHours ? String(stagedUpdate.timeHours) : "",
  );
  const [logDateDraft, setLogDateDraft] = useState(
    stagedUpdate?.logDate ?? targetDate,
  );
  const [descriptionDraft, setDescriptionDraft] = useState(
    stagedUpdate?.description ?? "",
  );
  const [formError, setFormError] = useState<string | null>(null);

  const effectiveStatus = normalizeStatus(stagedUpdate?.status ?? task.status);
  const effectiveHours = task.loggedHours + (stagedUpdate?.timeHours ?? 0);
  const isLogged = effectiveHours > 0 || task.hasWorklog;

  const hasClearableState =
    statusDraft !== normalizeStatus(task.status) ||
    hoursDraft !== "" ||
    logDateDraft !== targetDate ||
    descriptionDraft !== "" ||
    Boolean(stagedUpdate);

  const handleClear = () => {
    setStatusDraft(normalizeStatus(task.status));
    setHoursDraft("");
    setLogDateDraft(targetDate);
    setDescriptionDraft("");
    setFormError(null);
    if (stagedUpdate) {
      onClearUpdate(task.id);
    }
  };

  const handleSave = () => {
    setFormError(null);
    const trimmedHours = hoursDraft.trim();
    const parsedHours =
      trimmedHours === "" ? undefined : Number.parseFloat(trimmedHours);

    if (
      parsedHours !== undefined &&
      (Number.isNaN(parsedHours) || parsedHours <= 0)
    ) {
      setFormError(t("dailyCheckin.validation.timeHoursPositive"));
      return;
    }

    if (parsedHours !== undefined && logDateDraft > checkinDate) {
      setFormError(t("dailyCheckin.validation.futureLogDate"));
      return;
    }

    const statusChanged = statusDraft !== normalizeStatus(task.status);
    if (!statusChanged && parsedHours === undefined) {
      setFormError(t("dailyCheckin.validation.updateRequired"));
      return;
    }

    const trimmedDescription = descriptionDraft.trim();
    const nextUpdate: DailyCheckinTaskUpdateItem = {
      taskId: task.id,
      ...(statusChanged ? { status: statusDraft } : {}),
      ...(parsedHours !== undefined
        ? {
            timeHours: parsedHours,
            logDate: logDateDraft || targetDate,
            ...(trimmedDescription ? { description: trimmedDescription } : {}),
          }
        : {}),
    };

    onStageUpdate(task.id, nextUpdate);
    onToggleExpand();
  };

  return (
    <div className="flex flex-col">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggleExpand}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onToggleExpand();
          }
        }}
        className={cn(
          "flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-surface-elevated",
          isExpanded && "bg-surface-elevated/80",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="w-16 shrink-0 font-mono text-[11px] text-muted-foreground">
            {task.code}
          </span>
          <span className="truncate text-[13px] font-medium text-foreground">
            {task.title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="inline-flex w-24 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2 py-0.5 text-[11px] text-foreground-secondary">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                STATUS_DOT_CLASS[effectiveStatus],
              )}
            />
            <span className="truncate">
              {t(`pbi.status.${effectiveStatus}`)}
            </span>
          </span>

          <div className="flex w-20 items-center justify-end gap-1.5 font-mono text-[11px] tabular-nums">
            {isLogged ? (
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2Icon className="size-3.5 shrink-0" />
                <span>{effectiveHours.toFixed(1)}h</span>
              </span>
            ) : (
              <span className="text-muted-foreground">
                {t("dailyCheckin.task.notLogged")}
              </span>
            )}
          </div>

          <span
            aria-hidden="true"
            className={cn(
              "flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors",
              isExpanded && "bg-white/[0.06] text-foreground",
            )}
          >
            <ChevronDownIcon
              className={cn(
                "size-4 transition-transform duration-150",
                isExpanded && "rotate-180",
              )}
            />
          </span>
        </div>
      </div>

      {isExpanded && (
        <div className="flex flex-col gap-2.5 border-t border-border bg-surface-inset px-3.5 py-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="flex flex-col gap-1 sm:col-span-4">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("dailyCheckin.form.status")}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-elevated"
                    />
                  }
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        STATUS_DOT_CLASS[statusDraft],
                      )}
                    />
                    <span className="truncate">
                      {t(`pbi.status.${statusDraft}`)}
                    </span>
                  </span>
                  <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="w-40 rounded-xl border border-border bg-popover p-1 shadow-xl"
                >
                  {TASK_STATUS_OPTIONS.map((option) => (
                    <DropdownMenuItem
                      key={option}
                      onClick={() => setStatusDraft(option)}
                      className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          STATUS_DOT_CLASS[option],
                        )}
                      />
                      <span>{t(`pbi.status.${option}`)}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-4">
              <label
                htmlFor={`checkin-hours-${task.id}`}
                className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {t("dailyCheckin.form.timeSpent")}
              </label>
              <div className="flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 focus-within:border-foreground/30">
                <input
                  id={`checkin-hours-${task.id}`}
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={hoursDraft}
                  onChange={(event) => setHoursDraft(event.target.value)}
                  placeholder="1.5"
                  className="min-w-0 flex-1 bg-transparent font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground/60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <span className="text-[11px] text-muted-foreground">
                  {t("task.detail.hoursUnit")}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-4">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("dailyCheckin.form.workDate")}
              </span>
              <DatePicker
                value={logDateDraft}
                onChange={(next) => setLogDateDraft(next ?? targetDate)}
                placeholder={t("task.fields.selectDate")}
                clearLabel={t("task.fields.clearDate")}
                ariaLabel={t("dailyCheckin.form.workDate")}
                locale={locale}
                align="end"
                className="h-8 w-full rounded-lg bg-surface"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={`checkin-desc-${task.id}`}
              className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {t("dailyCheckin.form.description")}
            </label>
            <textarea
              id={`checkin-desc-${task.id}`}
              rows={2}
              value={descriptionDraft}
              onChange={(event) => setDescriptionDraft(event.target.value)}
              placeholder={t("dailyCheckin.form.descriptionPlaceholder")}
              className="w-full resize-none rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-foreground/30 focus:outline-none"
            />
          </div>

          {formError && (
            <p className="text-[11px] text-destructive">{formError}</p>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={!hasClearableState}
              onClick={handleClear}
              className="h-7 rounded-md border border-destructive/30 bg-destructive/10 px-2.5 text-[11px] font-medium text-destructive transition-colors hover:bg-destructive/20 disabled:pointer-events-none disabled:opacity-40"
            >
              {t("dailyCheckin.form.clear")}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  onToggleExpand();
                }}
                className="h-7 rounded-md px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="h-7 rounded-md bg-accent px-3 text-[11px] font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                {t("dailyCheckin.form.saveUpdate")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
