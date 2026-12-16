import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format, isValid, parse } from "date-fns";
import {
  ClockIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/shared/hooks/useAuth";
import { ApiError } from "@/shared/types/error";
import { useTaskWorklogs } from "../../../hooks";
import type { MemberDetail, WorklogResponse } from "../../../types";
import { ScrumProgressBar } from "../../ScrumProgressBar";

const ISO_DATE_FORMAT = "yyyy-MM-dd";

const getTodayIsoDate = (): string => format(new Date(), ISO_DATE_FORMAT);

const formatShortDate = (value: string, locale: string): string => {
  const isoMatch = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const parsed = isoMatch
    ? parse(value, ISO_DATE_FORMAT, new Date())
    : new Date(value);
  if (!isValid(parsed)) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
  }).format(parsed);
};

type TaskWorklogSectionProps = {
  projectId: string;
  taskId: string;
  worklogs: WorklogResponse[];
  estimatedTimeHour?: number | null;
  members: MemberDetail[];
  isLocked?: boolean;
};

export const TaskWorklogSection = ({
  projectId,
  taskId,
  worklogs,
  estimatedTimeHour,
  members,
  isLocked = false,
}: TaskWorklogSectionProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const { user: currentUser } = useAuth();
  const { createMutation, updateMutation, deleteMutation } = useTaskWorklogs(
    projectId,
    taskId,
  );

  const currentUserId = currentUser?.id ?? "";

  const [isAdding, setIsAdding] = useState(false);
  const [hoursDraft, setHoursDraft] = useState("1");
  const [logDateDraft, setLogDateDraft] = useState(getTodayIsoDate);
  const [descDraft, setDescDraft] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editHoursDraft, setEditHoursDraft] = useState("");
  const [editLogDateDraft, setEditLogDateDraft] = useState("");
  const [editDescDraft, setEditDescDraft] = useState("");

  const totalLogged = worklogs.reduce((sum, item) => sum + item.timeHours, 0);
  const estimate = estimatedTimeHour ?? 0;
  const percent =
    estimate > 0 ? Math.min(100, Math.round((totalLogged / estimate) * 100)) : 0;
  const remaining = estimate > 0 ? Math.max(0, estimate - totalLogged) : null;

  const resolveMemberName = (memberUserId: string): string => {
    const found = members.find((m) => m.userId === memberUserId);
    if (found) return found.name;
    if (currentUser?.id === memberUserId) return currentUser.username;
    return t("task.worklog.memberFallback");
  };

  const handleOpenAdd = () => {
    if (isLocked) return;
    setHoursDraft("1");
    setLogDateDraft(getTodayIsoDate());
    setDescDraft("");
    setIsAdding(true);
  };

  const handleCreate = async () => {
    const hours = Number.parseFloat(hoursDraft);
    if (!currentUserId || !logDateDraft || Number.isNaN(hours) || hours <= 0) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        assigneeId: currentUserId,
        timeHours: hours,
        logDate: logDateDraft,
        description: descDraft.trim() || undefined,
      });
      setIsAdding(false);
      setDescDraft("");
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.worklog.error");
      toast.add({
        title: t("task.worklog.errorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleStartEdit = (worklog: WorklogResponse) => {
    setEditingId(worklog.id);
    setEditHoursDraft(String(worklog.timeHours));
    setEditLogDateDraft(worklog.logDate || getTodayIsoDate());
    setEditDescDraft(worklog.description ?? "");
  };

  const handleSaveEdit = async (worklogId: string) => {
    const hours = Number.parseFloat(editHoursDraft);
    if (!editLogDateDraft || Number.isNaN(hours) || hours <= 0) return;

    try {
      await updateMutation.mutateAsync({
        worklogId,
        data: {
          timeHours: hours,
          logDate: editLogDateDraft,
          description: editDescDraft.trim(),
        },
      });
      setEditingId(null);
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.worklog.error");
      toast.add({
        title: t("task.worklog.errorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleDelete = async (worklogId: string) => {
    try {
      await deleteMutation.mutateAsync(worklogId);
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.worklog.error");
      toast.add({
        title: t("task.worklog.errorTitle"),
        description,
        type: "error",
      });
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-border bg-surface-inset/40 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <ClockIcon className="size-3.5 text-indigo-300" />
          <span>{t("task.worklog.title")}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-md bg-indigo-400/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-indigo-300">
            {totalLogged}h{estimate > 0 ? ` / ${estimate}h` : ""}
          </span>
          {!isLocked && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-indigo-300 transition-colors hover:bg-indigo-400/10 hover:text-indigo-200"
            >
              <PlusIcon className="size-3" />
              <span>{t("task.worklog.log")}</span>
            </button>
          )}
        </div>
      </div>

      {estimate > 0 && (
        <div className="space-y-1">
          <ScrumProgressBar value={percent} />
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              {t("task.worklog.loggedPercent", {
                hours: totalLogged,
                percent,
              })}
            </span>
            {remaining !== null && (
              <span>{t("task.worklog.remaining", { hours: remaining })}</span>
            )}
          </div>
        </div>
      )}

      {isAdding && (
        <div className="space-y-2 rounded-lg border border-border bg-surface p-2.5">
          <div className="flex items-center gap-2">
            <DatePicker
              value={logDateDraft}
              onChange={(next) => setLogDateDraft(next ?? "")}
              placeholder={t("task.fields.selectDate")}
              clearLabel={t("task.fields.clearDate")}
              ariaLabel={t("task.worklog.logDate")}
              locale={locale}
              align="start"
              className="min-w-0 flex-1"
            />
            <div className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-surface-elevated px-2.5 py-1 focus-within:border-foreground/25 focus-within:bg-surface-inset">
              <input
                type="number"
                min="0.1"
                step="0.5"
                value={hoursDraft}
                onChange={(event) => setHoursDraft(event.target.value)}
                placeholder="1.5"
                aria-label={t("task.worklog.hours")}
                className="w-10 bg-transparent text-center font-mono text-xs text-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="text-[11px] text-muted-foreground">
                {t("task.detail.hoursUnit")}
              </span>
            </div>
          </div>
          <input
            type="text"
            value={descDraft}
            onChange={(event) => setDescDraft(event.target.value)}
            placeholder={t("task.worklog.descriptionPlaceholder")}
            className="w-full rounded-md border border-border bg-surface-inset px-2 py-1 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="rounded px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
            >
              {t("common.cancel")}
            </button>
            <button
              type="button"
              disabled={
                createMutation.isPending ||
                !currentUserId ||
                !logDateDraft ||
                !(Number.parseFloat(hoursDraft) > 0)
              }
              onClick={handleCreate}
              className="inline-flex items-center gap-1 rounded bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground hover:bg-accent-hover disabled:opacity-40"
            >
              {createMutation.isPending && (
                <Loader2Icon className="size-3 animate-spin" />
              )}
              <span>{t("common.save")}</span>
            </button>
          </div>
        </div>
      )}

      {worklogs.length > 0 && (
        <div className="max-h-48 space-y-2 overflow-y-auto pr-0.5">
          {worklogs.map((entry) => {
            const memberName = resolveMemberName(entry.assigneeId);
            const isEditing = editingId === entry.id;

            if (isEditing) {
              return (
                <div
                  key={entry.id}
                  className="space-y-1.5 rounded-lg border border-border bg-surface p-2"
                >
                  <div className="flex items-center gap-2">
                    <DatePicker
                      value={editLogDateDraft}
                      onChange={(next) => setEditLogDateDraft(next ?? "")}
                      placeholder={t("task.fields.selectDate")}
                      clearLabel={t("task.fields.clearDate")}
                      ariaLabel={t("task.worklog.logDate")}
                      locale={locale}
                      align="start"
                      className="min-w-0 flex-1"
                    />
                    <div className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-surface-elevated px-2.5 py-1 focus-within:border-foreground/25 focus-within:bg-surface-inset">
                      <input
                        type="number"
                        min="0.1"
                        step="0.5"
                        value={editHoursDraft}
                        onChange={(event) =>
                          setEditHoursDraft(event.target.value)
                        }
                        aria-label={t("task.worklog.hours")}
                        className="w-10 bg-transparent text-center font-mono text-xs text-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <span className="text-[11px] text-muted-foreground">
                        {t("task.detail.hoursUnit")}
                      </span>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={editDescDraft}
                    onChange={(event) => setEditDescDraft(event.target.value)}
                    placeholder={t("task.worklog.descriptionPlaceholder")}
                    className="w-full rounded border border-border bg-surface-inset px-2 py-1 text-xs text-foreground focus:outline-none"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      {t("common.cancel")}
                    </button>
                    <button
                      type="button"
                      disabled={
                        updateMutation.isPending ||
                        !editLogDateDraft ||
                        !(Number.parseFloat(editHoursDraft) > 0)
                      }
                      onClick={() => handleSaveEdit(entry.id)}
                      className="rounded bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground hover:bg-accent-hover disabled:opacity-40"
                    >
                      {t("common.save")}
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={entry.id}
                className="group rounded-lg border border-border/70 bg-surface-inset px-2.5 py-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-indigo-400/25 bg-indigo-400/15 text-[9px] font-semibold text-indigo-300">
                      {memberName[0]?.toUpperCase() ?? "?"}
                    </span>
                    <span className="truncate font-medium text-foreground">
                      {memberName}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono text-[11px] font-semibold text-indigo-300">
                      {entry.timeHours}h
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {formatShortDate(entry.logDate || entry.createdAt, locale)}
                    </span>
                    {!isLocked && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(entry)}
                          aria-label={t("common.edit")}
                          className="rounded p-0.5 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100"
                        >
                          <PencilIcon className="size-3" />
                        </button>
                        <button
                          type="button"
                          disabled={deleteMutation.isPending}
                          onClick={() => handleDelete(entry.id)}
                          aria-label={t("task.worklog.delete")}
                          className="rounded p-0.5 text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100"
                        >
                          <Trash2Icon className="size-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {entry.description && (
                  <p className="mt-1 pl-5 text-[11px] text-muted-foreground">
                    {entry.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
