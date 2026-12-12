import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRightIcon, LayersIcon, Loader2Icon } from "lucide-react";
import { Link } from "react-router-dom";
import { MarkdownContent, MarkdownEditor } from "@/components/common";
import type { TaskResponse, UpdateTaskRequest } from "../../../types";

type TaskInlineContentProps = {
  projectId: string;
  task: TaskResponse;
  isUpdating: boolean;
  isLocked?: boolean;
  onUpdate: (data: UpdateTaskRequest) => Promise<void>;
};

export const TaskInlineContent = ({
  projectId,
  task,
  isUpdating,
  isLocked = false,
  onUpdate,
}: TaskInlineContentProps) => {
  const { t } = useTranslation();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(task.title);
  const titleCancelledRef = useRef(false);

  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState(
    task.description ?? "",
  );
  const descriptionDraftRef = useRef(task.description ?? "");
  const descriptionCancelledRef = useRef(false);

  const startEditingTitle = () => {
    titleCancelledRef.current = false;
    setTitleDraft(task.title);
    setIsEditingTitle(true);
  };

  const commitTitle = async () => {
    if (titleCancelledRef.current) {
      titleCancelledRef.current = false;
      setIsEditingTitle(false);
      return;
    }

    const trimmed = titleDraft.trim();
    setIsEditingTitle(false);

    if (!trimmed || trimmed === task.title) {
      return;
    }

    await onUpdate({ title: trimmed });
  };

  const startEditingDescription = () => {
    const initial = task.description ?? "";
    descriptionCancelledRef.current = false;
    descriptionDraftRef.current = initial;
    setDescriptionDraft(initial);
    setIsEditingDescription(true);
  };

  const commitDescription = async () => {
    if (descriptionCancelledRef.current) {
      descriptionCancelledRef.current = false;
      setIsEditingDescription(false);
      return;
    }

    const current = task.description ?? "";
    const nextDescription = descriptionDraftRef.current;
    setIsEditingDescription(false);

    if (nextDescription === current) {
      return;
    }

    await onUpdate({ description: nextDescription });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {isEditingTitle ? (
            <input
              type="text"
              autoFocus
              maxLength={256}
              value={titleDraft}
              onChange={(event) => setTitleDraft(event.target.value)}
              onBlur={commitTitle}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  event.currentTarget.blur();
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  titleCancelledRef.current = true;
                  setIsEditingTitle(false);
                }
              }}
              aria-label={t("task.fields.title")}
              className="min-w-0 flex-1 rounded-lg border border-border bg-surface-inset px-2.5 py-1 text-xl font-semibold tracking-tight text-foreground outline-none focus:border-foreground/25"
            />
          ) : isLocked ? (
            <h1 className="min-w-0 flex-1 truncate py-1 text-left text-xl font-semibold tracking-tight text-foreground">
              {task.title}
            </h1>
          ) : (
            <button
              type="button"
              onClick={startEditingTitle}
              title={t("pbi.detail.clickToEdit")}
              className="min-w-0 flex-1 cursor-text truncate rounded-lg px-2 py-1 text-left text-xl font-semibold tracking-tight text-foreground transition-colors hover:bg-white/[0.04]"
            >
              {task.title}
            </button>
          )}
        </div>

        {isUpdating && (
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2Icon className="size-3.5 animate-spin" />
            <span>{t("pbi.detail.saving")}</span>
          </span>
        )}
      </div>

      <Link
        to={`/projects/${projectId}/pbis/${task.pbi.id}`}
        className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-2.5 transition-colors hover:border-foreground/20 hover:bg-surface-elevated"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <LayersIcon className="size-4 shrink-0 text-info" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {t("task.fields.parentPbi")}
            </p>
            <div className="flex items-center gap-2">
              <span className="shrink-0 font-mono text-xs font-medium text-foreground-secondary">
                {task.pbi.code}
              </span>
              <span className="truncate text-xs font-medium text-foreground group-hover:text-info">
                {task.pbi.name}
              </span>
            </div>
          </div>
        </div>
        <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
      </Link>

      {isEditingDescription ? (
        <div className="space-y-1.5">
          <MarkdownEditor
            autoFocus
            value={descriptionDraft}
            onChange={(nextValue) => {
              descriptionDraftRef.current = nextValue;
              setDescriptionDraft(nextValue);
            }}
            onBlur={commitDescription}
            onSubmitShortcut={commitDescription}
            onCancel={() => {
              descriptionCancelledRef.current = true;
              setIsEditingDescription(false);
            }}
            placeholder={t("pbi.detail.descriptionPlaceholder")}
            ariaLabel={t("task.fields.description")}
            className="min-h-[120px] max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-surface-inset px-3 py-2.5 text-sm leading-relaxed text-foreground-secondary focus-within:border-foreground/25"
            editorClassName="min-h-[96px]"
          />
          <p className="text-[11px] text-muted-foreground">
            {t("pbi.detail.descriptionEditHint")}
          </p>
        </div>
      ) : isLocked ? (
        <div className="block max-h-64 w-full overflow-y-auto py-2 text-left text-sm leading-relaxed">
          {task.description ? (
            <MarkdownContent
              content={task.description}
              className="text-foreground-secondary"
            />
          ) : (
            <span className="text-muted-foreground/70">
              {t("pbi.detail.descriptionPlaceholder")}
            </span>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={startEditingDescription}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              startEditingDescription();
            }
          }}
          title={t("pbi.detail.clickToEdit")}
          className="-mx-2.5 block max-h-64 w-full cursor-text overflow-y-auto rounded-lg px-2.5 py-2 text-left text-sm leading-relaxed transition-colors hover:bg-white/[0.04]"
        >
          {task.description ? (
            <MarkdownContent
              content={task.description}
              className="text-foreground-secondary"
            />
          ) : (
            <span className="text-muted-foreground/70">
              {t("pbi.detail.descriptionPlaceholder")}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
