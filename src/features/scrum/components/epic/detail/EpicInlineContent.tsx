import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2Icon } from "lucide-react";
import { MarkdownContent, MarkdownEditor } from "@/components/common";
import type { EpicDetailResponse, UpdateEpicRequest } from "../../../types";

type EpicInlineContentProps = {
  epic: EpicDetailResponse;
  isUpdating: boolean;
  onUpdate: (data: UpdateEpicRequest) => Promise<void>;
};

export const EpicInlineContent = ({
  epic,
  isUpdating,
  onUpdate,
}: EpicInlineContentProps) => {
  const { t } = useTranslation();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(epic.name);
  const nameCancelledRef = useRef(false);

  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState(
    epic.description ?? "",
  );
  const descriptionDraftRef = useRef(epic.description ?? "");
  const descriptionCancelledRef = useRef(false);

  const startEditingName = () => {
    nameCancelledRef.current = false;
    setNameDraft(epic.name);
    setIsEditingName(true);
  };

  const commitName = async () => {
    if (nameCancelledRef.current) {
      nameCancelledRef.current = false;
      setIsEditingName(false);
      return;
    }

    const trimmed = nameDraft.trim();
    setIsEditingName(false);

    if (!trimmed || trimmed === epic.name) {
      return;
    }

    await onUpdate({ name: trimmed });
  };

  const startEditingDescription = () => {
    const initial = epic.description ?? "";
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

    const current = epic.description ?? "";
    const nextDescription = descriptionDraftRef.current;
    setIsEditingDescription(false);

    if (nextDescription === current) {
      return;
    }

    await onUpdate({ description: nextDescription });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        {isEditingName ? (
          <input
            type="text"
            autoFocus
            maxLength={128}
            value={nameDraft}
            onChange={(event) => setNameDraft(event.target.value)}
            onBlur={commitName}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              } else if (event.key === "Escape") {
                event.preventDefault();
                nameCancelledRef.current = true;
                setIsEditingName(false);
              }
            }}
            aria-label={t("epic.create.nameLabel")}
            className="w-full rounded-lg border border-border bg-surface-inset px-2.5 py-1 text-xl font-semibold tracking-tight text-foreground outline-none focus:border-foreground/25"
          />
        ) : (
          <button
            type="button"
            onClick={startEditingName}
            title={t("pbi.detail.clickToEdit")}
            className="-mx-2 w-full cursor-text rounded-lg px-2 py-1 text-left text-xl font-semibold tracking-tight text-foreground transition-colors hover:bg-white/[0.04]"
          >
            {epic.name}
          </button>
        )}

        {isUpdating && (
          <span className="mt-2 inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2Icon className="size-3.5 animate-spin" />
            <span>{t("pbi.detail.saving")}</span>
          </span>
        )}
      </div>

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
            ariaLabel={t("epic.create.descriptionLabel")}
            className="min-h-[120px] max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-surface-inset px-3 py-2.5 text-sm leading-relaxed text-foreground-secondary focus-within:border-foreground/25"
            editorClassName="min-h-[96px]"
          />
          <p className="text-[11px] text-muted-foreground">
            {t("pbi.detail.descriptionEditHint")}
          </p>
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
          {epic.description ? (
            <MarkdownContent
              content={epic.description}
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
