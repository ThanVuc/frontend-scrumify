import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ChevronDownIcon,
  FilterIcon,
  PlusIcon,
  UnlinkIcon,
} from "lucide-react";
import { EmptySearchState } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { EpicBacklogItem, PbiStatus } from "../../../types";
import {
  PBI_STATUS_OPTIONS,
  PbiStatusBadge,
  PbiStatusIcon,
  normalizePbiStatus,
} from "../../pbi/PbiMetadataBadges";

type EpicBacklogSectionProps = {
  items: EpicBacklogItem[];
  onSelectPbi: (pbiId: string) => void;
  onAddPbiClick: () => void;
  onUnlinkPbi: (pbiId: string) => void;
  unlinkingPbiId?: string | null;
};

export const EpicBacklogSection = ({
  items,
  onSelectPbi,
  onAddPbiClick,
  onUnlinkPbi,
  unlinkingPbiId,
}: EpicBacklogSectionProps) => {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<PbiStatus | undefined>();

  const filteredItems = statusFilter
    ? items.filter((item) => normalizePbiStatus(item.status) === statusFilter)
    : items;

  return (
    <section className="space-y-3 border-t border-border pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {t("epic.detail.backlogItemsTitle")}
          </h2>
          <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-muted-foreground">
            {items.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-foreground"
                />
              }
            >
              <FilterIcon className="size-3 text-muted-foreground" />
              <span>
                {statusFilter
                  ? t(`pbi.status.${statusFilter}`)
                  : t("epic.detail.statusAll")}
              </span>
              <ChevronDownIcon className="size-3.5 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              <DropdownMenuItem
                onClick={() => setStatusFilter(undefined)}
                className="rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
              >
                {t("pbi.list.allStatuses")}
              </DropdownMenuItem>
              {PBI_STATUS_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => setStatusFilter(option)}
                  className="gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground"
                >
                  <PbiStatusIcon status={option} />
                  <span>{t(`pbi.status.${option}`)}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAddPbiClick}
            className="h-auto gap-1 rounded-full border-border bg-white/[0.04] px-3 py-1 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground"
          >
            <PlusIcon className="size-3.5" />
            {t("epic.detail.addPbi")}
          </Button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center text-xs text-muted-foreground">
            {t("epic.detail.noLinkedPbis")}
          </div>
        ) : (
          <EmptySearchState
            compact
            title={t("pbi.list.emptySearchTitle")}
            description={t("epic.detail.noFilteredPbis")}
            onClear={() => setStatusFilter(undefined)}
            className="rounded-xl border border-border bg-surface"
          />
        )
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              role="link"
              tabIndex={0}
              onClick={() => onSelectPbi(item.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectPbi(item.id);
                }
              }}
              className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <PbiStatusIcon status={item.status} className="shrink-0" />
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {item.code}
                </span>
                <span className="truncate text-sm text-foreground">
                  {item.title}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.storyPoint !== null && (
                  <span className="rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                    {item.storyPoint} {t("pbi.detail.spUnit")}
                  </span>
                )}
                <PbiStatusBadge status={item.status} />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={unlinkingPbiId === item.id}
                  title={t("epic.detail.unlinkPbi")}
                  aria-label={t("epic.detail.unlinkPbiAria", {
                    code: item.code,
                  })}
                  onClick={(event) => {
                    event.stopPropagation();
                    onUnlinkPbi(item.id);
                  }}
                  className="text-muted-foreground hover:bg-white/[0.06] hover:text-destructive"
                >
                  <UnlinkIcon className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
