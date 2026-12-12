import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CheckCircle2Icon,
  CircleIcon,
  Loader2Icon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { ApiError } from "@/shared/types/error";
import { useTaskChecklists } from "../../../hooks";
import type { ChecklistResponse } from "../../../types";
import { ScrumProgressBar } from "../../ScrumProgressBar";

type TaskChecklistSectionProps = {
  projectId: string;
  taskId: string;
  checklists: ChecklistResponse[];
  isLocked?: boolean;
};

export const TaskChecklistSection = ({
  projectId,
  taskId,
  checklists,
  isLocked = false,
}: TaskChecklistSectionProps) => {
  const { t } = useTranslation();
  const { createMutation, updateMutation, deleteMutation } =
    useTaskChecklists(projectId, taskId);

  const [newItemName, setNewItemName] = useState("");
  const [isAddFocused, setIsAddFocused] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");
  const editCancelledRef = useRef(false);

  const completedCount = checklists.filter((item) => item.isDone).length;
  const totalCount = checklists.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleCreate = async () => {
    const trimmed = newItemName.trim();
    if (!trimmed || createMutation.isPending) return;

    try {
      await createMutation.mutateAsync({ name: trimmed });
      setNewItemName("");
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.checklist.error");
      toast.add({
        title: t("task.checklist.errorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleToggle = async (item: ChecklistResponse) => {
    if (busyId) return;
    setBusyId(item.id);
    try {
      await updateMutation.mutateAsync({
        checklistId: item.id,
        data: { isDone: !item.isDone },
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.checklist.error");
      toast.add({
        title: t("task.checklist.errorTitle"),
        description,
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const startEditingItem = (item: ChecklistResponse) => {
    editCancelledRef.current = false;
    setEditingId(item.id);
    setEditingDraft(item.name);
  };

  const commitItemEdit = async (item: ChecklistResponse) => {
    if (editCancelledRef.current) {
      editCancelledRef.current = false;
      setEditingId(null);
      return;
    }

    const trimmed = editingDraft.trim();
    setEditingId(null);

    if (!trimmed || trimmed === item.name) {
      return;
    }

    setBusyId(item.id);
    try {
      await updateMutation.mutateAsync({
        checklistId: item.id,
        data: { name: trimmed },
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.checklist.error");
      toast.add({
        title: t("task.checklist.errorTitle"),
        description,
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (checklistId: string) => {
    if (busyId) return;
    setBusyId(checklistId);
    try {
      await deleteMutation.mutateAsync(checklistId);
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("task.checklist.error");
      toast.add({
        title: t("task.checklist.errorTitle"),
        description,
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-3 border-t border-border pt-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {t("task.checklist.title")}
          </h2>
          <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-muted-foreground">
            {t("task.checklist.progress", {
              completed: completedCount,
              total: totalCount,
            })}
          </span>
        </div>

        <ScrumProgressBar value={progressPercent} className="w-24" />
      </div>

      <div className="space-y-1.5">
        {checklists.map((item) => {
          const isBusy = busyId === item.id;
          const isEditing = editingId === item.id;

          return (
            <div key={item.id} className="space-y-1">
              <div className="group flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 transition-colors hover:border-foreground/20">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isLocked || Boolean(busyId)}
                    onClick={() => handleToggle(item)}
                    aria-label={item.name}
                    className="shrink-0"
                  >
                    {isBusy ? (
                      <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
                    ) : item.isDone ? (
                      <CheckCircle2Icon className="size-4 text-emerald-400" />
                    ) : (
                      <CircleIcon className="size-4 text-muted-foreground" />
                    )}
                  </button>

                  {isEditing ? (
                    <input
                      type="text"
                      autoFocus
                      maxLength={256}
                      value={editingDraft}
                      onChange={(event) => setEditingDraft(event.target.value)}
                      onBlur={() => commitItemEdit(item)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          event.currentTarget.blur();
                        } else if (event.key === "Escape") {
                          event.preventDefault();
                          editCancelledRef.current = true;
                          setEditingId(null);
                        }
                      }}
                      className="w-full rounded border border-foreground/25 bg-surface-inset px-2 py-0.5 text-xs text-foreground outline-none"
                    />
                  ) : isLocked ? (
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate text-left text-xs",
                        item.isDone
                          ? "text-muted-foreground line-through"
                          : "text-foreground",
                      )}
                    >
                      {item.name}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEditingItem(item)}
                      title={t("pbi.detail.clickToEdit")}
                      className={cn(
                        "min-w-0 flex-1 cursor-text truncate text-left text-xs transition-colors hover:text-foreground",
                        item.isDone
                          ? "text-muted-foreground line-through"
                          : "text-foreground",
                      )}
                    >
                      {item.name}
                    </button>
                  )}
                </div>

                {!isEditing && !isLocked && (
                  <button
                    type="button"
                    disabled={Boolean(busyId)}
                    onClick={() => handleDelete(item.id)}
                    aria-label={t("task.checklist.delete")}
                    title={t("task.checklist.delete")}
                    className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/15 hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-40"
                  >
                    <Trash2Icon className="size-3.5" />
                  </button>
                )}
              </div>

              {isEditing && (
                <p className="pl-1 text-[11px] text-muted-foreground">
                  {t("task.checklist.editHint")}
                </p>
              )}
            </div>
          );
        })}

        {!isLocked && (
          <div className="space-y-1">
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-surface/60 px-3 py-2 focus-within:border-accent/50">
              {createMutation.isPending ? (
                <Loader2Icon className="size-3.5 shrink-0 animate-spin text-muted-foreground" />
              ) : (
                <PlusIcon className="size-3.5 shrink-0 text-muted-foreground" />
              )}
              <input
                type="text"
                value={newItemName}
                disabled={createMutation.isPending}
                onFocus={() => setIsAddFocused(true)}
                onBlur={() => setIsAddFocused(false)}
                onChange={(event) => setNewItemName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleCreate();
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    setNewItemName("");
                    event.currentTarget.blur();
                  }
                }}
                placeholder={t("task.checklist.addPlaceholder")}
                className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>

            {isAddFocused && (
              <p className="pl-1 text-[11px] text-muted-foreground">
                {t("task.checklist.addHint")}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
