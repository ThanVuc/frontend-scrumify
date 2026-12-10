import { useTranslation } from "react-i18next";
import {
  ChevronDownIcon,
  CircleDashedIcon,
  ClockIcon,
  LayersIcon,
  PlusIcon,
  SignalHighIcon,
  TagIcon,
  UserIcon,
} from "lucide-react";
import { MarkdownEditor } from "@/components/common";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { PBI_PRIORITY_OPTIONS } from "../../components/pbi/PbiMetadataBadges";
import { TASK_WORK_TYPE_OPTIONS } from "../../components/task/TaskMetadataBadges";
import { useProjectPbis } from "../../hooks";
import type { ProjectDetailResponse } from "../../types";
import type { CreateTaskFormInstance } from "./createTask.form";

type CreateTaskFieldsProps = {
  form: CreateTaskFormInstance;
  project: ProjectDetailResponse;
  sprintId?: string;
  onAddPbisToSprint?: () => void;
};

export const CreateTaskFields = ({
  form,
  project,
  sprintId,
  onAddPbisToSprint,
}: CreateTaskFieldsProps) => {
  const { t } = useTranslation();
  const { data: backlog } = useProjectPbis(project.id);
  const allPbis = backlog?.pbis ?? [];
  const pbis = sprintId
    ? allPbis.filter(
        (item) => (item.sprint?.id ?? item.sprintId) === sprintId,
      )
    : allPbis;
  const members = project.members ?? [];

  return (
    <div className="space-y-4 px-6 py-4">
      <form.Field name="title">
        {(field) => {
          const error = field.state.meta.errors[0];
          const errorKey =
            typeof error === "string"
              ? error
              : error && typeof error === "object" && "message" in error
                ? String(error.message)
                : null;

          return (
            <div className="space-y-1">
              <input
                type="text"
                autoFocus
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                placeholder={t("task.create.titlePlaceholder")}
                className="w-full bg-transparent text-base font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {field.state.meta.isTouched && errorKey && (
                <p className="text-xs text-destructive">
                  {t(errorKey as never)}
                </p>
              )}
            </div>
          );
        }}
      </form.Field>

      <form.Field name="description">
        {(field) => (
          <MarkdownEditor
            value={field.state.value}
            onChange={field.handleChange}
            placeholder={t("task.create.descriptionPlaceholder")}
            editorClassName="min-h-24 max-h-36"
          />
        )}
      </form.Field>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <form.Field name="pbiId">
          {(field) => {
            const selectedPbi = pbis.find(
              (item) => item.id === field.state.value,
            );
            const error = field.state.meta.errors[0];
            const errorKey =
              typeof error === "string"
                ? error
                : error && typeof error === "object" && "message" in error
                  ? String(error.message)
                  : null;

            return (
              <div className="flex flex-col gap-1">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <button
                        type="button"
                        className="inline-flex max-w-52 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
                      />
                    }
                  >
                    <LayersIcon className="size-3.5 shrink-0 text-info" />
                    <span className="truncate">
                      {selectedPbi
                        ? `${selectedPbi.code} ${selectedPbi.title}`
                        : t("task.fields.selectPbi")}
                    </span>
                    <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="max-h-60 w-64 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
                  >
                    {pbis.length === 0 ? (
                      <div className="space-y-2 px-2.5 py-2 text-xs text-muted-foreground">
                        <p>
                          {sprintId
                            ? t("sprint.board.noSprintPbis")
                            : t("task.create.noPbis")}
                        </p>
                        {sprintId && onAddPbisToSprint && (
                          <button
                            type="button"
                            onClick={onAddPbisToSprint}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
                          >
                            <PlusIcon className="size-3" />
                            <span>{t("sprint.board.addPbis")}</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      pbis.map((pbi) => (
                        <DropdownMenuItem
                          key={pbi.id}
                          onClick={() => field.handleChange(pbi.id)}
                          className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                        >
                          <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                            {pbi.code}
                          </span>
                          <span className="truncate">{pbi.title}</span>
                        </DropdownMenuItem>
                      ))
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
                {field.state.meta.isTouched && errorKey && (
                  <p className="text-[11px] text-destructive">
                    {t(errorKey as never)}
                  </p>
                )}
              </div>
            );
          }}
        </form.Field>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-muted-foreground">
          <CircleDashedIcon className="size-3.5" />
          <span>{t("pbi.status.TODO")}</span>
        </span>

        <form.Field name="workType">
          {(field) => (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
                  />
                }
              >
                <TagIcon className="size-3.5 text-muted-foreground" />
                <span>{t(`task.workType.${field.state.value}`)}</span>
                <ChevronDownIcon className="size-3 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-44 rounded-xl border border-border bg-popover p-1 shadow-xl"
              >
                {TASK_WORK_TYPE_OPTIONS.map((option) => (
                  <DropdownMenuItem
                    key={option}
                    onClick={() => field.handleChange(option)}
                    className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                  >
                    {t(`task.workType.${option}`)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </form.Field>

        <form.Field name="assigneeId">
          {(field) => {
            const selectedMember = members.find(
              (m) => m.userId === field.state.value,
            );

            return (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="inline-flex max-w-40 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
                    />
                  }
                >
                  <UserIcon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">
                    {selectedMember
                      ? selectedMember.name
                      : t("task.fields.unassigned")}
                  </span>
                  <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="max-h-60 w-48 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl"
                >
                  <DropdownMenuItem
                    onClick={() => field.handleChange(null)}
                    className="rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground focus:bg-white/[0.06] focus:text-foreground"
                  >
                    {t("task.fields.unassigned")}
                  </DropdownMenuItem>
                  {members.map((member) => (
                    <DropdownMenuItem
                      key={member.userId}
                      onClick={() => field.handleChange(member.userId)}
                      className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                    >
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-[9px] font-semibold text-foreground">
                        {member.name[0]?.toUpperCase() ?? "?"}
                      </span>
                      <span className="truncate">{member.name}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          }}
        </form.Field>

        <form.Field name="estimatedTimeHour">
          {(field) => (
            <label className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary focus-within:border-accent/60">
              <ClockIcon className="size-3.5 text-muted-foreground" />
              <input
                type="number"
                min={0}
                step="0.5"
                value={field.state.value ?? ""}
                onChange={(event) => {
                  const raw = event.target.value;
                  if (raw === "") {
                    field.handleChange(null);
                    return;
                  }
                  const parsed = Number.parseFloat(raw);
                  field.handleChange(Number.isNaN(parsed) ? null : parsed);
                }}
                placeholder="0"
                aria-label={t("task.fields.estimate")}
                className="w-8 bg-transparent text-center font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground/60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="text-muted-foreground">
                {t("task.detail.hoursUnit")}
              </span>
            </label>
          )}
        </form.Field>

        <form.Field name="priority">
          {(field) => (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
                  />
                }
              >
                <SignalHighIcon className="size-3.5 text-muted-foreground" />
                <span>{t(`pbi.priority.${field.state.value}`)}</span>
                <ChevronDownIcon className="size-3 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-36 rounded-xl border border-border bg-popover p-1 shadow-xl"
              >
                {PBI_PRIORITY_OPTIONS.map((option) => (
                  <DropdownMenuItem
                    key={option}
                    onClick={() => field.handleChange(option)}
                    className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                  >
                    {t(`pbi.priority.${option}`)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </form.Field>

        <form.Field name="isDebt">
          {(field) => (
            <button
              type="button"
              onClick={() => field.handleChange(!field.state.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                field.state.value
                  ? "border-destructive/40 bg-destructive/15 text-destructive"
                  : "border-border bg-surface-elevated text-muted-foreground hover:bg-white/[0.08] hover:text-foreground",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  field.state.value ? "bg-destructive" : "bg-muted-foreground",
                )}
              />
              <span>{t("task.fields.debt")}</span>
            </button>
          )}
        </form.Field>
      </div>
    </div>
  );
};
