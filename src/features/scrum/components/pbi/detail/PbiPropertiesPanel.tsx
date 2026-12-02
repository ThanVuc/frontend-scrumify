import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArchiveIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  ClockIcon,
  GaugeIcon,
  LayersIcon,
  RefreshCwIcon,
  SignalHighIcon,
  TagIcon,
  UserIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProjectEpics } from "../../../hooks";
import { ScrumCodePropertyRow } from "../../ScrumCodePropertyRow";
import type {
  EpicSummary,
  PbiResponse,
  ProjectDetailResponse,
  SprintSummary,
  UpdatePbiRequest,
} from "../../../types";
import {
  PBI_PRIORITY_OPTIONS,
  PBI_STATUS_OPTIONS,
  PBI_TYPE_OPTIONS,
  PbiStatusIcon,
  PbiTypeIcon,
  normalizePbiPriority,
  normalizePbiStatus,
  normalizePbiType,
} from "../PbiMetadataBadges";

const formatShortDate = (value: string, locale: string): string => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
};

type PbiPropertiesPanelProps = {
  pbi: PbiResponse;
  project?: ProjectDetailResponse;
  isUpdating: boolean;
  onUpdate: (data: UpdatePbiRequest) => Promise<void>;
  onArchive: () => void;
};

export const PbiPropertiesPanel = ({
  pbi,
  project,
  isUpdating,
  onUpdate,
  onArchive,
}: PbiPropertiesPanelProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";

  const [isEditingPoints, setIsEditingPoints] = useState(false);
  const [pointsDraft, setPointsDraft] = useState(
    pbi.storyPoints !== null ? String(pbi.storyPoints) : "",
  );
  const pointsCancelledRef = useRef(false);

  const normalizedType = normalizePbiType(pbi.type);
  const normalizedStatus = normalizePbiStatus(pbi.status);
  const normalizedPriority = normalizePbiPriority(pbi.priority);

  const sprintOptionsMap = new Map<string, SprintSummary>();
  if (pbi.sprint) {
    sprintOptionsMap.set(pbi.sprint.id, pbi.sprint);
  }
  if (project?.activeSprint) {
    sprintOptionsMap.set(project.activeSprint.id, {
      id: project.activeSprint.id,
      name: project.activeSprint.name,
    });
  }
  const sprintOptions = Array.from(sprintOptionsMap.values());

  const { data: epicList } = useProjectEpics(project?.id);
  const epicOptionsMap = new Map<string, EpicSummary>();
  for (const item of epicList?.items ?? []) {
    epicOptionsMap.set(item.id, { id: item.id, name: item.name });
  }
  if (pbi.epic) {
    epicOptionsMap.set(pbi.epic.id, pbi.epic);
  }
  const epicOptions = Array.from(epicOptionsMap.values());

  const startEditingPoints = () => {
    pointsCancelledRef.current = false;
    setPointsDraft(pbi.storyPoints !== null ? String(pbi.storyPoints) : "");
    setIsEditingPoints(true);
  };

  const commitPoints = async () => {
    if (pointsCancelledRef.current) {
      pointsCancelledRef.current = false;
      setIsEditingPoints(false);
      return;
    }

    setIsEditingPoints(false);
    const trimmed = pointsDraft.trim();
    const nextValue = trimmed === "" ? null : Number.parseInt(trimmed, 10);

    if (
      nextValue !== null &&
      (Number.isNaN(nextValue) || nextValue < 0)
    ) {
      return;
    }

    if (nextValue === pbi.storyPoints) {
      return;
    }

    await onUpdate({ storyPoints: nextValue });
  };

  return (
    <aside className="w-full shrink-0 space-y-4 rounded-xl border border-border bg-surface p-4 lg:w-72">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t("pbi.detail.propertiesTitle")}
      </h2>

      <div className="space-y-3 text-xs">
        <ScrumCodePropertyRow code={pbi.code} />

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <TagIcon className="size-3.5" />
            {t("pbi.fields.type")}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isUpdating}
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <PbiTypeIcon type={normalizedType} />
              <span>{t(`pbi.type.${normalizedType}`)}</span>
              <ChevronDownIcon className="size-3 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-40 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {PBI_TYPE_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => {
                    if (option !== normalizedType) {
                      onUpdate({ type: option });
                    }
                  }}
                  className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  <PbiTypeIcon type={option} />
                  <span>{t(`pbi.type.${option}`)}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <PbiStatusIcon status={normalizedStatus} />
            {t("pbi.fields.status")}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isUpdating}
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <PbiStatusIcon status={normalizedStatus} />
              <span>{t(`pbi.status.${normalizedStatus}`)}</span>
              <ChevronDownIcon className="size-3 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {PBI_STATUS_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => {
                    if (option !== normalizedStatus) {
                      onUpdate({ status: option });
                    }
                  }}
                  className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  <PbiStatusIcon status={option} />
                  <span>{t(`pbi.status.${option}`)}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <SignalHighIcon className="size-3.5" />
            {t("pbi.fields.priority")}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isUpdating}
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <span>{t(`pbi.priority.${normalizedPriority}`)}</span>
              <ChevronDownIcon className="size-3 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-40 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {PBI_PRIORITY_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => {
                    if (option !== normalizedPriority) {
                      onUpdate({ priority: option });
                    }
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  {t(`pbi.priority.${option}`)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <UserIcon className="size-3.5" />
            {t("pbi.fields.createdBy")}
          </span>
          <span className="inline-flex max-w-36 items-center gap-1.5 text-xs font-medium text-foreground-secondary">
            {pbi.createdBy?.name ? (
              <>
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated text-[10px] font-semibold text-foreground"
                >
                  {pbi.createdBy.name[0]?.toUpperCase() ?? "?"}
                </span>
                <span className="truncate">{pbi.createdBy.name}</span>
              </>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <CalendarIcon className="size-3.5" />
            <span>{t("pbi.fields.sprint")}</span>
            {project?.id && pbi.sprint && (
              <Link
                to={
                  project.activeSprint?.id === pbi.sprint.id
                    ? `/projects/${project.id}/sprints/active`
                    : `/projects/${project.id}/sprints`
                }
                title={t("pbi.detail.openSprint")}
                aria-label={t("pbi.detail.openSprint")}
                className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
              >
                <ArrowUpRightIcon className="size-3.5" />
              </Link>
            )}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isUpdating}
              render={
                <button
                  type="button"
                  className="inline-flex max-w-36 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <span className="truncate">
                {pbi.sprint ? pbi.sprint.name : t("pbi.fields.noSprint")}
              </span>
              <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              <DropdownMenuItem
                onClick={() => {
                  if (pbi.sprint || pbi.sprintId) {
                    onUpdate({ sprintId: null });
                  }
                }}
                className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
              >
                {t("pbi.fields.noSprint")}
              </DropdownMenuItem>
              {sprintOptions.map((sprint) => (
                <DropdownMenuItem
                  key={sprint.id}
                  onClick={() => {
                    if ((pbi.sprint?.id ?? pbi.sprintId) !== sprint.id) {
                      onUpdate({ sprintId: sprint.id });
                    }
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  {sprint.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <GaugeIcon className="size-3.5" />
            {t("pbi.fields.storyPoints")}
          </span>

          {isEditingPoints ? (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-foreground/25 bg-surface-inset px-2 py-0.5">
              <input
                type="number"
                min={0}
                step={1}
                autoFocus
                value={pointsDraft}
                onChange={(event) => setPointsDraft(event.target.value)}
                onBlur={commitPoints}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    event.currentTarget.blur();
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    pointsCancelledRef.current = true;
                    setIsEditingPoints(false);
                  }
                }}
                aria-label={t("pbi.fields.storyPoints")}
                className="w-10 bg-transparent text-center font-mono text-xs text-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="text-[11px] text-muted-foreground">
                {t("pbi.detail.spUnit")}
              </span>
            </div>
          ) : (
            <button
              type="button"
              disabled={isUpdating}
              onClick={startEditingPoints}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 font-mono text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
            >
              <span>{pbi.storyPoints ?? "—"}</span>
              <span className="text-muted-foreground">
                {t("pbi.detail.spUnit")}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <LayersIcon className="size-3.5" />
            <span>{t("pbi.fields.epic")}</span>
            {project?.id && (pbi.epic?.id || pbi.epicId) && (
              <Link
                to={`/projects/${project.id}/epics/${pbi.epic?.id ?? pbi.epicId}`}
                title={t("pbi.detail.openEpic")}
                aria-label={t("pbi.detail.openEpic")}
                className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
              >
                <ArrowUpRightIcon className="size-3.5" />
              </Link>
            )}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isUpdating}
              render={
                <button
                  type="button"
                  className="inline-flex max-w-36 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
                />
              }
            >
              <span className="truncate">
                {pbi.epic ? pbi.epic.name : t("pbi.fields.noEpic")}
              </span>
              <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              <DropdownMenuItem
                onClick={() => {
                  if (pbi.epicId) {
                    onUpdate({ epicId: null });
                  }
                }}
                className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
              >
                {t("pbi.fields.noEpic")}
              </DropdownMenuItem>
              {epicOptions.map((epic) => (
                <DropdownMenuItem
                  key={epic.id}
                  onClick={() => {
                    if (pbi.epicId !== epic.id) {
                      onUpdate({ epicId: epic.id });
                    }
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  <span className="truncate">{epic.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="space-y-2 border-t border-border pt-3 text-xs">
        <div className="flex items-center justify-between gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <ClockIcon className="size-3.5" />
            {t("pbi.detail.created")}
          </span>
          <span className="font-mono text-foreground-subtle">
            {formatShortDate(pbi.createdAt, locale)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <RefreshCwIcon className="size-3.5" />
            {t("pbi.detail.updated")}
          </span>
          <span className="font-mono text-foreground-subtle">
            {formatShortDate(pbi.updatedAt, locale)}
          </span>
        </div>
      </div>

      <div className="border-t border-border pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUpdating}
          onClick={onArchive}
          className="h-auto w-full justify-center gap-1.5 rounded-lg border-destructive/30 bg-destructive/10 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/20 hover:text-destructive"
        >
          <ArchiveIcon className="size-3.5" />
          <span>{t("pbi.detail.archive")}</span>
        </Button>
      </div>
    </aside>
  );
};
