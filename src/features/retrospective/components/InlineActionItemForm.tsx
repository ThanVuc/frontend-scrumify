import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDownIcon, Loader2Icon, PlusIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { ApiError } from "@/shared/types/error";
import type { ProjectContextMember } from "@/shared/types/projectContext";
import { useCreateActionItem } from "../hooks";
import { createActionItemSchema } from "../types";

type InlineActionItemFormProps = {
  projectId: string;
  sprintId: string;
  itemId: string;
  members: ProjectContextMember[];
  onClose: () => void;
};

export const InlineActionItemForm = ({
  projectId,
  sprintId,
  itemId,
  members,
  onClose,
}: InlineActionItemFormProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const createMutation = useCreateActionItem(projectId, sprintId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState<string>(
    members[0]?.userId ?? "",
  );
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const selectedMember = members.find((m) => m.userId === assigneeId);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const parsed = createActionItemSchema.safeParse({
      title: title.trim(),
      description: description.trim() || undefined,
      assigneeId,
      dueDate: dueDate || null,
    });

    if (!parsed.success) {
      setErrorText(t("retrospective.actionItem.validationError"));
      return;
    }

    setErrorText(null);
    try {
      await createMutation.mutateAsync({
        itemId,
        data: parsed.data,
      });
      toast.add({
        title: t("retrospective.actionItem.createdTitle"),
        description: t("retrospective.actionItem.createdDescription"),
        type: "success",
      });
      setTitle("");
      setDescription("");
      setDueDate(null);
      onClose();
    } catch (err) {
      const descriptionMessage =
        err instanceof ApiError && err.message
          ? err.message
          : t("retrospective.actionItem.createError");
      toast.add({
        title: t("retrospective.actionItem.createErrorTitle"),
        description: descriptionMessage,
        type: "error",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="ml-1 border-l border-accent/40 pl-4 pt-1"
    >
      <div className="space-y-2.5 rounded-lg border border-accent/30 bg-surface p-3">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-12">
          <div className="md:col-span-6">
            <input
              type="text"
              autoFocus
              maxLength={256}
              value={title}
              onChange={(event) => {
                if (errorText) setErrorText(null);
                setTitle(event.target.value);
              }}
              placeholder={t("retrospective.actionItem.titlePlaceholder")}
              aria-label={t("retrospective.actionItem.titlePlaceholder")}
              className="h-8 w-full rounded-lg border border-border bg-surface-inset px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-accent/60 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-border bg-surface-inset px-2.5 text-xs text-foreground-secondary transition-colors hover:border-foreground/20 hover:text-foreground"
                  />
                }
              >
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <UserIcon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">
                    {selectedMember
                      ? selectedMember.name
                      : t("retrospective.actionItem.selectAssignee")}
                  </span>
                </span>
                <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="max-h-52 w-48 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
              >
                {members.map((member) => (
                  <DropdownMenuItem
                    key={member.userId}
                    onClick={() => {
                      if (errorText) setErrorText(null);
                      setAssigneeId(member.userId);
                    }}
                    className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                  >
                    <span className="truncate">{member.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="md:col-span-3">
            <DatePicker
              value={dueDate}
              onChange={setDueDate}
              placeholder={t("retrospective.actionItem.dueDatePlaceholder")}
              clearLabel={t("task.fields.clearDate")}
              ariaLabel={t("retrospective.actionItem.dueDatePlaceholder")}
              locale={locale}
              align="end"
              className="h-8 w-full py-1"
            />
          </div>
        </div>

        <input
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder={t("retrospective.actionItem.descriptionPlaceholder")}
          aria-label={t("retrospective.actionItem.descriptionPlaceholder")}
          className="h-7 w-full rounded-lg border border-border bg-surface-inset px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground/70 focus:border-accent/60 focus:outline-none"
        />

        {errorText && <p className="text-[11px] text-destructive">{errorText}</p>}

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onClose}
            className="text-[11px] text-muted-foreground hover:text-foreground"
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            size="xs"
            disabled={createMutation.isPending}
            className="gap-1 rounded-md bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground hover:bg-accent-hover disabled:opacity-40"
          >
            {createMutation.isPending ? (
              <Loader2Icon className="size-3 animate-spin" />
            ) : (
              <PlusIcon className="size-3" />
            )}
            <span>{t("retrospective.actionItem.saveActionItem")}</span>
          </Button>
        </div>
      </div>
    </form>
  );
};
