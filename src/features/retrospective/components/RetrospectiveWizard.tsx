import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  CheckIcon,
  CircleIcon,
  EyeOffIcon,
  HistoryIcon,
  Loader2Icon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { ConfirmDialog } from "@/components/common";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { ApiError } from "@/shared/types/error";
import type { ProjectContextMember } from "@/shared/types/projectContext";
import {
  useCompleteRetrospective,
  useDeleteActionItem,
  useDismissRetroItem,
} from "../hooks";
import {
  ACTION_ITEM_STATUS,
  type SprintRetrospectiveResponse,
} from "../types";
import { InlineActionItemForm } from "./InlineActionItemForm";

type RetrospectiveWizardProps = {
  projectId: string;
  retrospective: SprintRetrospectiveResponse;
  members: ProjectContextMember[];
  onCancel?: () => void;
};

const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

export const RetrospectiveWizard = ({
  projectId,
  retrospective,
  members,
  onCancel,
}: RetrospectiveWizardProps) => {
  const { t } = useTranslation();
  const [step, setStep] = useState<1 | 2>(1);
  const [activeInlineItemId, setActiveInlineItemId] = useState<string | null>(
    null,
  );
  const [isCompleteConfirmOpen, setIsCompleteConfirmOpen] = useState(false);

  const dismissItemMutation = useDismissRetroItem(
    projectId,
    retrospective.sprintId,
  );
  const deleteActionItemMutation = useDeleteActionItem(
    projectId,
    retrospective.sprintId,
  );
  const completeMutation = useCompleteRetrospective(
    projectId,
    retrospective.sprintId,
  );

  const handleDismissItem = async (itemId: string) => {
    try {
      await dismissItemMutation.mutateAsync(itemId);
      if (activeInlineItemId === itemId) {
        setActiveInlineItemId(null);
      }
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("retrospective.wizard.actionError");
      toast.add({
        title: t("retrospective.wizard.actionErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleDeleteActionItem = async (actionItemId: string) => {
    try {
      await deleteActionItemMutation.mutateAsync(actionItemId);
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("retrospective.wizard.actionError");
      toast.add({
        title: t("retrospective.wizard.actionErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleComplete = async () => {
    try {
      await completeMutation.mutateAsync();
      toast.add({
        title: t("retrospective.wizard.completedTitle"),
        description: t("retrospective.wizard.completedDescription"),
        type: "success",
      });
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("retrospective.wizard.actionError");
      toast.add({
        title: t("retrospective.wizard.actionErrorTitle"),
        description,
        type: "error",
      });
    }
  };

  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-modal shadow-2xl",
        step === 1 ? "max-w-4xl" : "max-w-3xl",
      )}
    >
      <div className="space-y-4 border-b border-border px-6 pt-5 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[17px] font-semibold tracking-tight text-foreground">
              {t("retrospective.wizard.modalTitle")}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 font-mono text-[11px] text-foreground-secondary">
              {retrospective.sprintName}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            <EyeOffIcon className="size-3 text-info" />
            <span>{t("retrospective.anonymousBadge")}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3 py-2",
              step === 1
                ? "border-accent/40 bg-surface-elevated"
                : "border-emerald-500/25 bg-surface-inset",
            )}
          >
            {step === 1 ? (
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-[11px] font-semibold text-accent-foreground">
                1
              </span>
            ) : (
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <CheckIcon className="size-3.5" />
              </span>
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold text-foreground">
                {t("retrospective.wizard.step1Title")}
              </div>
              <div
                className={cn(
                  "text-[11px]",
                  step === 1 ? "text-info" : "text-emerald-400",
                )}
              >
                {step === 1
                  ? t("retrospective.wizard.stepActive")
                  : t("retrospective.wizard.stepCompleted")}
              </div>
            </div>
          </div>

          <div
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3 py-2",
              step === 2
                ? "border-accent/40 bg-surface-elevated"
                : "border-border bg-surface-inset",
            )}
          >
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px]",
                step === 2
                  ? "bg-accent font-semibold text-accent-foreground"
                  : "bg-surface-elevated font-medium text-muted-foreground",
              )}
            >
              2
            </span>
            <div className="min-w-0">
              <div
                className={cn(
                  "text-xs",
                  step === 2
                    ? "font-semibold text-foreground"
                    : "font-medium text-muted-foreground",
                )}
              >
                {t("retrospective.wizard.step2Title")}
              </div>
              <div
                className={cn(
                  "text-[11px]",
                  step === 2 ? "text-info" : "text-muted-foreground",
                )}
              >
                {step === 2
                  ? t("retrospective.wizard.stepActive")
                  : t("retrospective.wizard.stepUpcoming")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {step === 1 ? (
        <>
          <div className="flex-1 px-6 py-5">
            <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-400" />
                    <h3 className="text-[13px] font-semibold text-foreground">
                      {t("retrospective.form.wentWellTitle")}
                    </h3>
                    <span className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {retrospective.sprintName}
                    </span>
                  </div>
                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
                    {retrospective.wentWellItems.length}
                  </span>
                </div>

                {retrospective.wentWellItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    {t("retrospective.wizard.emptyWentWell")}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {retrospective.wentWellItems.map((item) => (
                      <div
                        key={item.id}
                        className="group flex items-start justify-between gap-2.5 rounded-xl border border-border bg-surface-inset p-3 transition-colors hover:border-emerald-500/30"
                      >
                        <p className="text-[13px] leading-relaxed text-foreground">
                          {item.content}
                        </p>
                        <button
                          type="button"
                          disabled={dismissItemMutation.isPending}
                          onClick={() => void handleDismissItem(item.id)}
                          title={t("retrospective.wizard.dismissItem")}
                          aria-label={t("retrospective.wizard.dismissItem")}
                          className="shrink-0 rounded-md p-1 text-muted-foreground opacity-60 transition-all hover:bg-surface-elevated hover:text-foreground group-hover:opacity-100 disabled:opacity-30"
                        >
                          <XIcon className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                  <div className="flex items-center gap-2">
                    <HistoryIcon className="size-4 text-amber-300" />
                    <h3 className="text-[13px] font-semibold text-foreground">
                      {t("retrospective.wizard.previousRetroTitle")}
                    </h3>
                    {retrospective.previousRetro && (
                      <span className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {retrospective.previousRetro.sprintName}
                      </span>
                    )}
                  </div>
                  <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                    {retrospective.previousRetro?.needsImprovementItems
                      .length ?? 0}
                  </span>
                </div>

                {!retrospective.previousRetro ||
                retrospective.previousRetro.needsImprovementItems.length ===
                  0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    {t("retrospective.wizard.noPreviousRetro")}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {retrospective.previousRetro.needsImprovementItems.map(
                      (prevItem) => (
                        <div
                          key={prevItem.id}
                          className="space-y-2.5 rounded-xl border border-border bg-surface-inset p-3"
                        >
                          <div className="flex items-start gap-2">
                            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-amber-400" />
                            <p className="text-[13px] font-medium leading-snug text-foreground">
                              {prevItem.content}
                            </p>
                          </div>

                          {prevItem.actionItems.length > 0 && (
                            <div className="ml-1 space-y-1.5 border-l border-border pl-4">
                              {prevItem.actionItems.map((actionItem) => {
                                const isDone =
                                  actionItem.status === ACTION_ITEM_STATUS.DONE;
                                return (
                                  <div
                                    key={actionItem.id}
                                    className={cn(
                                      "flex items-center justify-between gap-2 rounded-lg border bg-surface px-2.5 py-2",
                                      isDone
                                        ? "border-border"
                                        : "border-amber-500/25",
                                    )}
                                  >
                                    <div className="flex min-w-0 items-center gap-2">
                                      {isDone ? (
                                        <CheckCircle2Icon className="size-3.5 shrink-0 text-emerald-400" />
                                      ) : (
                                        <CircleIcon className="size-3.5 shrink-0 text-amber-300" />
                                      )}
                                      <span
                                        className={cn(
                                          "truncate text-xs",
                                          isDone
                                            ? "text-muted-foreground line-through"
                                            : "text-foreground",
                                        )}
                                      >
                                        {actionItem.title}
                                      </span>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1.5">
                                      <span className="flex size-4 items-center justify-center rounded-full bg-surface-elevated font-mono text-[9px] text-foreground-secondary">
                                        {getInitials(actionItem.assignee.name)}
                                      </span>
                                      <span
                                        className={cn(
                                          "font-mono text-[10px]",
                                          isDone
                                            ? "text-emerald-400"
                                            : "text-amber-300",
                                        )}
                                      >
                                        {t(
                                          `retrospective.actionItemsPage.filters.${actionItem.status}`,
                                          { defaultValue: actionItem.status },
                                        )}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ),
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-inset/70 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="h-auto rounded-full border-border bg-surface-elevated px-4 py-2 text-[13px] font-medium text-foreground hover:bg-white/[0.08]"
            >
              {t("common.cancel")}
            </Button>

            <Button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex h-auto items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[13px] font-medium text-accent-foreground shadow-sm hover:bg-accent-hover"
            >
              <span>{t("retrospective.wizard.nextStep")}</span>
              <ArrowRightIcon className="size-3.5" />
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex-1 space-y-4 px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-amber-400" />
                <h3 className="text-[13px] font-semibold text-foreground">
                  {t("retrospective.form.needsImprovementTitle")}
                </h3>
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                  {retrospective.needsImprovementItems.length}
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {t("retrospective.wizard.clickPlusHint")}
              </span>
            </div>

            {retrospective.needsImprovementItems.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                {t("retrospective.wizard.emptyNeedsImprovement")}
              </p>
            ) : (
              <div className="space-y-3">
                {retrospective.needsImprovementItems.map((item) => {
                  const isAdding = activeInlineItemId === item.id;

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "space-y-2.5 rounded-xl border bg-surface-inset p-3.5",
                        isAdding ? "border-accent/40" : "border-border",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-amber-400" />
                          <p className="text-[13px] font-medium leading-snug text-foreground">
                            {item.content}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveInlineItemId(isAdding ? null : item.id)
                            }
                            title={t("retrospective.wizard.addActionItem")}
                            aria-label={t("retrospective.wizard.addActionItem")}
                            className={cn(
                              "inline-flex size-7 items-center justify-center rounded-lg border transition-colors",
                              isAdding
                                ? "border-accent/40 bg-accent/20 text-info"
                                : "border-border bg-surface-elevated text-info hover:bg-white/[0.08]",
                            )}
                          >
                            <PlusIcon className="size-4" />
                          </button>
                          <button
                            type="button"
                            disabled={dismissItemMutation.isPending}
                            onClick={() => void handleDismissItem(item.id)}
                            title={t("retrospective.wizard.dismissItem")}
                            aria-label={t("retrospective.wizard.dismissItem")}
                            className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground disabled:opacity-30"
                          >
                            <XIcon className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      {item.actionItems.length > 0 && (
                        <div className="ml-1 space-y-1.5 border-l border-border pl-4">
                          {item.actionItems.map((actionItem) => (
                            <div
                              key={actionItem.id}
                              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2"
                            >
                              <div className="min-w-0">
                                <span className="block truncate text-xs font-medium text-foreground">
                                  {actionItem.title}
                                </span>
                                {actionItem.description && (
                                  <span className="block truncate text-[11px] text-muted-foreground">
                                    {actionItem.description}
                                  </span>
                                )}
                              </div>
                              <div className="flex shrink-0 items-center gap-2.5">
                                <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-2 py-0.5">
                                  <span className="flex size-4 items-center justify-center rounded-full bg-accent/20 font-mono text-[9px] font-semibold text-info">
                                    {getInitials(actionItem.assignee.name)}
                                  </span>
                                  <span className="text-[11px] text-foreground">
                                    {actionItem.assignee.name}
                                  </span>
                                </div>
                                {actionItem.dueDate && (
                                  <span className="font-mono text-[11px] text-muted-foreground">
                                    {actionItem.dueDate}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  disabled={deleteActionItemMutation.isPending}
                                  onClick={() =>
                                    void handleDeleteActionItem(actionItem.id)
                                  }
                                  title={t(
                                    "retrospective.wizard.removeActionItem",
                                  )}
                                  aria-label={t(
                                    "retrospective.wizard.removeActionItem",
                                  )}
                                  className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground disabled:opacity-30"
                                >
                                  <XIcon className="size-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {isAdding && (
                        <InlineActionItemForm
                          projectId={projectId}
                          sprintId={retrospective.sprintId}
                          itemId={item.id}
                          members={members}
                          onClose={() => setActiveInlineItemId(null)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <p className="pt-1 text-xs text-muted-foreground">
              {t("retrospective.wizard.optionalActionItemsHint")}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-inset/70 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(1)}
              className="inline-flex h-auto items-center gap-1.5 rounded-full border-border bg-surface-elevated px-4 py-2 text-[13px] font-medium text-foreground hover:bg-white/[0.08]"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>{t("retrospective.wizard.prevStep")}</span>
            </Button>

            <Button
              type="button"
              disabled={completeMutation.isPending}
              onClick={() => setIsCompleteConfirmOpen(true)}
              className="inline-flex h-auto items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[13px] font-medium text-accent-foreground shadow-sm hover:bg-accent-hover disabled:opacity-40"
            >
              {completeMutation.isPending ? (
                <Loader2Icon className="size-3.5 animate-spin" />
              ) : null}
              <span>
                {completeMutation.isPending
                  ? t("retrospective.wizard.completing")
                  : t("retrospective.wizard.finish")}
              </span>
              {!completeMutation.isPending && <CheckIcon className="size-3.5" />}
            </Button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={isCompleteConfirmOpen}
        onOpenChange={setIsCompleteConfirmOpen}
        title={t("retrospective.wizard.completeConfirmTitle")}
        description={t("retrospective.wizard.completeConfirmDescription")}
        confirmLabel={t("retrospective.wizard.finish")}
        isLoading={completeMutation.isPending}
        onConfirm={async () => {
          await handleComplete();
          setIsCompleteConfirmOpen(false);
        }}
      />
    </div>
  );
};
