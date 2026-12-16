import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowUpDownIcon,
  Loader2Icon,
  MessageSquareIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { MarkdownContent, MarkdownEditor } from "@/components/common";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/shared/hooks/useAuth";
import { ApiError } from "@/shared/types/error";
import { useComments, type CommentTarget } from "../../hooks";
import type { CommentResponse } from "../../types";

const formatCommentTimestamp = (value: string, locale: string): string => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
};

type ScrumCommentsSectionProps = {
  comments: CommentResponse[];
  target: CommentTarget;
  isLocked?: boolean;
};

export const ScrumCommentsSection = ({
  comments,
  target,
  isLocked = false,
}: ScrumCommentsSectionProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const { user: currentUser } = useAuth();
  const { createMutation, updateMutation, deleteMutation } =
    useComments(target);

  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [composerText, setComposerText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");
  const editingDraftRef = useRef("");
  const editingCancelledRef = useRef(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const orderedComments =
    sortOrder === "asc" ? comments : [...comments].reverse();

  const handleSubmit = async () => {
    const trimmed = composerText.trim();
    if (!trimmed || createMutation.isPending) return;

    try {
      await createMutation.mutateAsync({ content: trimmed });
      setComposerText("");
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("comment.createError");
      toast.add({
        title: t("comment.errorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleStartEdit = (comment: CommentResponse) => {
    editingCancelledRef.current = false;
    editingDraftRef.current = comment.content;
    setEditingId(comment.id);
    setEditingDraft(comment.content);
  };

  const handleCommitEdit = async (comment: CommentResponse) => {
    if (editingCancelledRef.current) {
      editingCancelledRef.current = false;
      setEditingId(null);
      return;
    }

    const trimmed = editingDraftRef.current.trim();
    setEditingId(null);

    if (!trimmed || trimmed === comment.content.trim()) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        commentId: comment.id,
        data: { content: trimmed },
      });
      setEditingDraft("");
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("comment.updateError");
      toast.add({
        title: t("comment.errorTitle"),
        description,
        type: "error",
      });
    }
  };

  const handleDelete = async (commentId: string) => {
    if (deleteMutation.isPending) return;
    setDeletingId(commentId);

    try {
      await deleteMutation.mutateAsync(commentId);
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("comment.deleteError");
      toast.add({
        title: t("comment.errorTitle"),
        description,
        type: "error",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="space-y-4 border-t border-border pt-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {t("comment.title")}
          </h2>
          <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-muted-foreground">
            {comments.length}
          </span>
        </div>

        {comments.length > 1 && (
          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
            }
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
          >
            <ArrowUpDownIcon className="size-3" />
            <span>
              {sortOrder === "asc"
                ? t("comment.oldestFirst")
                : t("comment.newestFirst")}
            </span>
          </button>
        )}
      </div>

      {orderedComments.length === 0 ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface px-4 py-5 text-xs text-muted-foreground">
          <MessageSquareIcon className="size-3.5" />
          <span>{t("comment.empty")}</span>
        </div>
      ) : (
        <div className="space-y-3">
          {orderedComments.map((comment) => {
            const isAuthor =
              Boolean(currentUser?.id) && currentUser?.id === comment.user.id;
            const isEditing = editingId === comment.id;
            const isEdited = comment.updatedAt !== comment.createdAt;
            const isDeleting = deletingId === comment.id;

            return (
              <div
                key={comment.id}
                className="group rounded-xl border border-border bg-surface p-3.5"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated text-[11px] font-semibold text-foreground"
                    >
                      {comment.user.name[0]?.toUpperCase() ?? "?"}
                    </span>
                    <span className="truncate text-xs font-medium text-foreground">
                      {comment.user.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatCommentTimestamp(comment.createdAt, locale)}
                    </span>
                    {isEdited && (
                      <span className="text-[11px] text-foreground-subtle">
                        ({t("comment.edited")})
                      </span>
                    )}
                  </div>

                  {!isLocked && isAuthor && !isEditing && (
                    <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(comment)}
                        aria-label={t("comment.edit")}
                        title={t("comment.edit")}
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
                      >
                        <PencilIcon className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDelete(comment.id)}
                        aria-label={t("comment.delete")}
                        title={t("comment.delete")}
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <Loader2Icon className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2Icon className="size-3.5" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-1.5 pl-8">
                    <MarkdownEditor
                      autoFocus
                      value={editingDraft}
                      onChange={(nextValue) => {
                        editingDraftRef.current = nextValue;
                        setEditingDraft(nextValue);
                      }}
                      onBlur={() => handleCommitEdit(comment)}
                      onSubmitShortcut={() => handleCommitEdit(comment)}
                      onCancel={() => {
                        editingCancelledRef.current = true;
                        setEditingId(null);
                      }}
                      ariaLabel={t("comment.edit")}
                      className="min-h-[84px] max-h-52 w-full overflow-y-auto rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs leading-relaxed text-foreground-secondary focus-within:border-foreground/25"
                      editorClassName="min-h-[64px]"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      {t("pbi.detail.descriptionEditHint")}
                    </p>
                  </div>
                ) : !isLocked && isAuthor ? (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleStartEdit(comment)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        handleStartEdit(comment);
                      }
                    }}
                    title={t("pbi.detail.clickToEdit")}
                    className="ml-8 cursor-text rounded-lg px-2 py-1 text-xs text-foreground-secondary transition-colors hover:bg-white/[0.04]"
                  >
                    <MarkdownContent content={comment.content} />
                  </div>
                ) : (
                  <div className="pl-8 text-xs text-foreground-secondary">
                    <MarkdownContent content={comment.content} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!isLocked && (
        <div className="rounded-xl border border-border bg-surface p-3 focus-within:border-accent/50">
          <textarea
            value={composerText}
            onChange={(event) => setComposerText(event.target.value)}
            placeholder={t("comment.placeholder")}
            rows={3}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                handleSubmit();
              }
            }}
            className="w-full resize-none bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/60 pt-2">
            <span className="text-[11px] text-muted-foreground">
              {t("comment.shortcutHint")}
            </span>
            <Button
              type="button"
              size="sm"
              disabled={!composerText.trim() || createMutation.isPending}
              onClick={handleSubmit}
              className="h-7 gap-1.5 bg-accent px-3 text-xs font-medium text-accent-foreground hover:bg-accent-hover disabled:opacity-40"
            >
              {createMutation.isPending && (
                <Loader2Icon className="size-3 animate-spin" />
              )}
              {t("comment.submit")}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
};
