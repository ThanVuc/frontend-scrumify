import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CalendarIcon,
  CheckCircle2Icon,
  CheckIcon,
  Loader2Icon,
  SearchIcon,
} from "lucide-react";
import { EmptySearchState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { ApiError } from "@/shared/types/error";
import { useAddPbisToSprint, useProjectPbis } from "../../hooks";
import type { PbiType } from "../../types";
import {
  PBI_TYPE_OPTIONS,
  PbiTypeBadge,
  normalizePbiType,
} from "../pbi/PbiMetadataBadges";
import { ScrumModalHeader } from "../ScrumModalHeader";
import { formatSprintDateRange } from "./SprintMetadata";

type AddPbisToSprintDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  sprintId: string;
  sprintName: string;
  startDate?: string | null;
  endDate?: string | null;
};

type AddPbisToSprintBodyProps = {
  projectId: string;
  sprintId: string;
  sprintName: string;
  startDate?: string | null;
  endDate?: string | null;
  onClose: () => void;
};

const AddPbisToSprintBody = ({
  projectId,
  sprintId,
  sprintName,
  startDate,
  endDate,
  onClose,
}: AddPbisToSprintBodyProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<PbiType | undefined>();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: backlog, isLoading } = useProjectPbis(projectId);
  const addPbisMutation = useAddPbisToSprint(projectId);

  const availablePbis = (backlog?.pbis ?? []).filter(
    (pbi) => (pbi.sprint?.id ?? pbi.sprintId) !== sprintId,
  );

  const normalizedSearch = search.trim().toLowerCase();
  const filteredPbis = availablePbis.filter((pbi) => {
    if (typeFilter && normalizePbiType(pbi.type) !== typeFilter) {
      return false;
    }
    if (!normalizedSearch) {
      return true;
    }
    return (
      pbi.code.toLowerCase().includes(normalizedSearch) ||
      pbi.title.toLowerCase().includes(normalizedSearch)
    );
  });

  const selectedIdSet = new Set(selectedIds);
  const selectedPoints = availablePbis
    .filter((pbi) => selectedIdSet.has(pbi.id))
    .reduce((sum, pbi) => sum + (pbi.storyPoints ?? 0), 0);

  const toggleSelect = (pbiId: string) => {
    setSelectedIds((prev) =>
      prev.includes(pbiId)
        ? prev.filter((id) => id !== pbiId)
        : [...prev, pbiId],
    );
  };

  const allVisibleSelected =
    filteredPbis.length > 0 &&
    filteredPbis.every((pbi) => selectedIdSet.has(pbi.id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredPbis.map((pbi) => pbi.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...filteredPbis.map((pbi) => pbi.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const handleSubmit = async () => {
    if (selectedIds.length === 0) return;

    try {
      await addPbisMutation.mutateAsync({
        sprintId,
        pbis: selectedIds,
      });
      toast.add({
        title: t("sprint.addPbis.successTitle"),
        description: t("sprint.addPbis.successDescription", {
          count: selectedIds.length,
          name: sprintName,
        }),
        type: "success",
      });
      onClose();
    } catch (err) {
      const description =
        err instanceof ApiError && err.message
          ? err.message
          : t("sprint.addPbis.errorDescription");
      toast.add({
        title: t("sprint.addPbis.errorTitle"),
        description,
        type: "error",
      });
    }
  };

  const dateRange = formatSprintDateRange(startDate, endDate, locale);

  return (
    <div>
      <ScrumModalHeader
        icon={<CalendarIcon className="size-3.5 text-info" />}
        badge={
          <span className="font-mono text-xs font-medium text-foreground">
            {sprintName}
          </span>
        }
        title={t("sprint.addPbis.headerTitle")}
      />

      <div className="space-y-4 px-6 py-4">
        <p className="text-xs text-muted-foreground">
          {dateRange
            ? t("sprint.addPbis.subtitleWithDates", {
                name: sprintName,
                dates: dateRange,
              })
            : t("sprint.addPbis.subtitle", { name: sprintName })}
        </p>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 py-1.5 focus-within:border-foreground/20">
            <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("sprint.addPbis.searchPlaceholder")}
              aria-label={t("sprint.addPbis.searchPlaceholder")}
              className="min-w-0 flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-surface-inset p-1">
            <button
              type="button"
              onClick={() => setTypeFilter(undefined)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                !typeFilter
                  ? "bg-surface-elevated text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t("epic.addPbis.allTab", { count: availablePbis.length })}
            </button>
            {PBI_TYPE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTypeFilter(option)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  typeFilter === option
                    ? "bg-surface-elevated text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t(`pbi.type.${option}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="grid grid-cols-[24px_84px_1fr_92px_56px] items-center gap-3 border-b border-border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <button
              type="button"
              onClick={toggleSelectAllVisible}
              aria-label={t("epic.addPbis.selectAll")}
              className={cn(
                "flex size-4 items-center justify-center rounded border transition-colors",
                allVisibleSelected
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-surface-inset",
              )}
            >
              {allVisibleSelected && <CheckIcon className="size-3" />}
            </button>
            <span>{t("epic.addPbis.colKey")}</span>
            <span>{t("epic.addPbis.colSummary")}</span>
            <span>{t("epic.addPbis.colType")}</span>
            <span className="text-right">{t("epic.addPbis.colPoints")}</span>
          </div>

          <div className="max-h-60 divide-y divide-border overflow-y-auto">
            {isLoading && (
              <div className="space-y-2 p-3">
                {[0, 1, 2].map((index) => (
                  <Skeleton
                    key={index}
                    className="h-9 rounded-lg bg-white/[0.06]"
                  />
                ))}
              </div>
            )}

            {!isLoading && filteredPbis.length === 0 && (
              availablePbis.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-muted-foreground">
                  {t("sprint.addPbis.emptyAvailable")}
                </div>
              ) : (
                <EmptySearchState
                  compact
                  title={t("pbi.list.emptySearchTitle")}
                  query={search}
                  onClear={() => {
                    setSearch("");
                    setTypeFilter(undefined);
                  }}
                />
              )
            )}

            {!isLoading &&
              filteredPbis.map((pbi) => {
                const isSelected = selectedIdSet.has(pbi.id);

                return (
                  <button
                    key={pbi.id}
                    type="button"
                    onClick={() => toggleSelect(pbi.id)}
                    className={cn(
                      "grid w-full grid-cols-[24px_84px_1fr_92px_56px] items-center gap-3 px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-surface-elevated",
                      isSelected && "bg-accent/10",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded border transition-colors",
                        isSelected
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-surface-inset",
                      )}
                    >
                      {isSelected && <CheckIcon className="size-3" />}
                    </span>
                    <span className="truncate font-mono text-muted-foreground">
                      {pbi.code}
                    </span>
                    <span className="truncate font-medium text-foreground">
                      {pbi.title}
                    </span>
                    <span>
                      <PbiTypeBadge type={pbi.type} />
                    </span>
                    <span className="text-right font-mono text-muted-foreground">
                      {pbi.storyPoints ?? "—"}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-surface-inset px-3.5 py-2 text-xs">
          <div className="flex items-center gap-2 text-foreground-secondary">
            <CheckCircle2Icon className="size-3.5 text-info" />
            <span>
              {t("epic.addPbis.selectedSummary", {
                count: selectedIds.length,
                points: selectedPoints,
              })}
            </span>
          </div>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("epic.addPbis.clearSelection")}
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border px-5 py-3.5">
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          {t("common.cancel")}
        </Button>
        <Button
          type="button"
          disabled={selectedIds.length === 0 || addPbisMutation.isPending}
          onClick={handleSubmit}
          className="inline-flex h-auto items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover disabled:opacity-40"
        >
          {addPbisMutation.isPending && (
            <Loader2Icon className="size-3.5 animate-spin" />
          )}
          <span>
            {t("sprint.addPbis.submit", { count: selectedIds.length })}
          </span>
        </Button>
      </div>
    </div>
  );
};

export const AddPbisToSprintDialog = ({
  open,
  onOpenChange,
  projectId,
  sprintId,
  sprintName,
  startDate,
  endDate,
}: AddPbisToSprintDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden rounded-xl border border-border bg-modal p-0 shadow-2xl ring-0 sm:max-w-2xl"
      >
        {open && (
          <AddPbisToSprintBody
            projectId={projectId}
            sprintId={sprintId}
            sprintName={sprintName}
            startDate={startDate}
            endDate={endDate}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
