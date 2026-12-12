import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowRightIcon,
  CircleAlertIcon,
  EyeOffIcon,
  Loader2Icon,
  LockIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { queryClient } from "@/lib/query-client";
import { cn } from "@/lib/utils";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { RETROSPECTIVE_QUERY_KEYS } from "@/shared/constants/queryKeys";
import { ApiError } from "@/shared/types/error";
import { useSubmitReflection } from "../hooks";
import { submitReflectionSchema } from "../types";

type ReflectionItem = {
  id: string;
  text: string;
};

type MemberReflectionFormProps = {
  projectId: string;
  sprintId: string;
  sprintName: string;
  statusLabel: string;
  onSuccess?: () => void;
  className?: string;
};

type ReflectionItemListSectionProps = {
  accent: "emerald" | "amber";
  title: string;
  hint: string;
  addPlaceholder: string;
  inputId: string;
  items: ReflectionItem[];
  draft: string;
  onDraftChange: (value: string) => void;
  onAddItem: () => void;
  onUpdateItem: (id: string, value: string) => void;
  onRemoveItem: (id: string) => void;
};

const ACCENT_STYLES = {
  emerald: {
    headerDot: "bg-emerald-400",
    itemDot: "bg-emerald-400/80",
    itemHoverBorder: "hover:border-emerald-500/40",
    addFocusBorder: "focus-within:border-emerald-500/50",
    addIcon: "text-emerald-400/80",
  },
  amber: {
    headerDot: "bg-amber-400",
    itemDot: "bg-amber-400/80",
    itemHoverBorder: "hover:border-amber-500/40",
    addFocusBorder: "focus-within:border-amber-500/50",
    addIcon: "text-amber-400/80",
  },
} as const;

const ReflectionItemListSection = ({
  accent,
  title,
  hint,
  addPlaceholder,
  inputId,
  items,
  draft,
  onDraftChange,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
}: ReflectionItemListSectionProps) => {
  const { t } = useTranslation();
  const styles = ACCENT_STYLES[accent];
  const hasDraft = draft.trim().length > 0;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
          <span className={cn("size-2 rounded-full", styles.headerDot)} />
          <span>{title}</span>
          <span className="rounded-md bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
            {items.length}
          </span>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          {t("retrospective.form.addOnePointPerItem")}
        </span>
      </div>

      <p className="text-xs text-muted-foreground">{hint}</p>

      {items.length > 0 && (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className={cn(
                "group flex items-center gap-2.5 rounded-xl border border-border bg-surface-inset px-3 py-2 transition-colors",
                styles.itemHoverBorder,
              )}
            >
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  styles.itemDot,
                )}
              />
              <input
                type="text"
                value={item.text}
                onChange={(event) => onUpdateItem(item.id, event.target.value)}
                className="flex-1 bg-transparent p-0 text-[13px] text-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onRemoveItem(item.id)}
                title={t("retrospective.form.removePoint")}
                aria-label={t("retrospective.form.removePoint")}
                className="rounded p-0.5 text-muted-foreground opacity-60 transition-all hover:text-rose-400 hover:opacity-100"
              >
                <XIcon className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-1.5">
        <div
          className={cn(
            "flex items-center gap-2 rounded-xl border border-dashed border-border bg-surface-inset/60 px-3 py-2 transition-colors",
            styles.addFocusBorder,
          )}
        >
          <PlusIcon className={cn("size-4 shrink-0", styles.addIcon)} />
          <input
            id={inputId}
            type="text"
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onAddItem();
              }
            }}
            placeholder={addPlaceholder}
            className="flex-1 bg-transparent p-0 text-[13px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
        </div>
        {hasDraft && (
          <p className="flex items-center gap-1.5 pl-1 text-[11px] text-foreground-secondary transition-colors">
            <span>{t("retrospective.form.pressPrefix")}</span>
            <kbd className="rounded border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-foreground-secondary">
              Enter
            </kbd>
            <span>{t("retrospective.form.toSaveSuffix")}</span>
          </p>
        )}
      </div>
    </div>
  );
};

export const MemberReflectionForm = ({
  projectId,
  sprintId,
  sprintName,
  statusLabel,
  onSuccess,
  className,
}: MemberReflectionFormProps) => {
  const { t } = useTranslation();
  const submitMutation = useSubmitReflection(projectId, sprintId);
  const nextItemIdRef = useRef(1);

  const [wentWellItems, setWentWellItems] = useState<ReflectionItem[]>([]);
  const [needsImprovementItems, setNeedsImprovementItems] = useState<
    ReflectionItem[]
  >([]);
  const [wentWellDraft, setWentWellDraft] = useState("");
  const [needsImprovementDraft, setNeedsImprovementDraft] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const createItem = (text: string): ReflectionItem => {
    const id = `item-${nextItemIdRef.current}`;
    nextItemIdRef.current += 1;
    return { id, text };
  };

  const handleAddWentWell = () => {
    const trimmed = wentWellDraft.trim();
    if (!trimmed) return;
    setValidationError(null);
    setWentWellItems((prev) => [...prev, createItem(trimmed)]);
    setWentWellDraft("");
  };

  const handleAddNeedsImprovement = () => {
    const trimmed = needsImprovementDraft.trim();
    if (!trimmed) return;
    setValidationError(null);
    setNeedsImprovementItems((prev) => [...prev, createItem(trimmed)]);
    setNeedsImprovementDraft("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const wentWell = [
      ...wentWellItems.map((item) => item.text.trim()),
      wentWellDraft.trim(),
    ].filter(Boolean);
    const needsImprovement = [
      ...needsImprovementItems.map((item) => item.text.trim()),
      needsImprovementDraft.trim(),
    ].filter(Boolean);

    const parsed = submitReflectionSchema.safeParse({
      wentWell,
      needsImprovement,
    });

    if (!parsed.success) {
      setValidationError(t("retrospective.form.validationError"));
      return;
    }

    setValidationError(null);

    try {
      await submitMutation.mutateAsync(parsed.data);
      toast.add({
        title: t("retrospective.form.submitSuccessTitle"),
        description: t("retrospective.form.submitSuccessDescription"),
        type: "success",
      });
      onSuccess?.();
    } catch (err) {
      if (
        err instanceof ApiError &&
        err.code === "retrospective.submission.already_submitted"
      ) {
        await queryClient.invalidateQueries({
          queryKey: RETROSPECTIVE_QUERY_KEYS.sprintRetro(projectId, sprintId),
        });
        toast.add({
          title: t("retrospective.form.alreadySubmittedTitle"),
          description: t("retrospective.form.alreadySubmittedDescription"),
          type: "info",
        });
      }
    }
  };

  const errorCode =
    submitMutation.error instanceof ApiError
      ? submitMutation.error.code
      : submitMutation.error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const errorMessage =
    submitMutation.error instanceof ApiError &&
    submitMutation.error.message &&
    submitMutation.error.message !== errorCode
      ? submitMutation.error.message
      : null;

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[680px] flex-col overflow-hidden rounded-2xl border border-border bg-modal shadow-2xl",
        className,
      )}
    >
      <div className="space-y-2.5 border-b border-border px-6 pt-5 pb-4">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-400">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            <span>
              {sprintName} · {statusLabel}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-[11px] font-medium text-foreground-secondary">
            <EyeOffIcon className="size-3 text-info" />
            <span>{t("retrospective.anonymousBadge")}</span>
          </span>
        </div>

        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {t("retrospective.form.modalTitle")}
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {t("retrospective.form.anonymityDescription")}
          </p>
        </div>
      </div>

      <form
        id="reflection-form"
        onSubmit={handleSubmit}
        className="space-y-5 px-6 py-5"
      >
        {validationError && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{t("retrospective.form.validationTitle")}</AlertTitle>
            <AlertDescription>{validationError}</AlertDescription>
          </Alert>
        )}

        {submitMutation.isError && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{t("retrospective.form.submitErrorTitle")}</AlertTitle>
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
        )}

        <ReflectionItemListSection
          accent="emerald"
          title={t("retrospective.form.wentWellTitle")}
          hint={t("retrospective.form.wentWellHint")}
          addPlaceholder={t("retrospective.form.wentWellAddPlaceholder")}
          inputId="went-well-new-input"
          items={wentWellItems}
          draft={wentWellDraft}
          onDraftChange={(value) => {
            if (validationError) setValidationError(null);
            setWentWellDraft(value);
          }}
          onAddItem={handleAddWentWell}
          onUpdateItem={(id, value) => {
            if (validationError) setValidationError(null);
            setWentWellItems((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, text: value } : item,
              ),
            );
          }}
          onRemoveItem={(id) => {
            setWentWellItems((prev) => prev.filter((item) => item.id !== id));
          }}
        />

        <ReflectionItemListSection
          accent="amber"
          title={t("retrospective.form.needsImprovementTitle")}
          hint={t("retrospective.form.needsImprovementHint")}
          addPlaceholder={t(
            "retrospective.form.needsImprovementAddPlaceholder",
          )}
          inputId="needs-improvement-new-input"
          items={needsImprovementItems}
          draft={needsImprovementDraft}
          onDraftChange={(value) => {
            if (validationError) setValidationError(null);
            setNeedsImprovementDraft(value);
          }}
          onAddItem={handleAddNeedsImprovement}
          onUpdateItem={(id, value) => {
            if (validationError) setValidationError(null);
            setNeedsImprovementItems((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, text: value } : item,
              ),
            );
          }}
          onRemoveItem={(id) => {
            setNeedsImprovementItems((prev) =>
              prev.filter((item) => item.id !== id),
            );
          }}
        />
      </form>

      <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-inset/70 px-6 py-4">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <LockIcon className="size-3.5 shrink-0" />
          <span>{t("retrospective.form.oneSubmissionRequired")}</span>
        </div>

        <Button
          type="submit"
          form="reflection-form"
          disabled={submitMutation.isPending}
          className="inline-flex h-auto items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[13px] font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-40"
        >
          {submitMutation.isPending ? (
            <Loader2Icon className="size-3.5 animate-spin" />
          ) : null}
          <span>
            {submitMutation.isPending
              ? t("retrospective.form.submitting")
              : t("retrospective.form.submit")}
          </span>
          {!submitMutation.isPending && <ArrowRightIcon className="size-3.5" />}
        </Button>
      </div>
    </div>
  );
};
