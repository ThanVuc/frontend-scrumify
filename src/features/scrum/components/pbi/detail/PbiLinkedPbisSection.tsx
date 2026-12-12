import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  Link2Icon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useProjectPbis } from "../../../hooks";
import type { PbiLinkItem } from "../../../types";
import {
  PbiLockedBadge,
  PbiStatusBadge,
  PbiStatusIcon,
} from "../PbiMetadataBadges";

type PbiLinkedPbisSectionProps = {
  projectId: string;
  currentPbiId: string;
  isLocked: boolean;
  linkedPbis: PbiLinkItem[];
  isUpdating: boolean;
  onUpdateLinkedPbis: (linkedPbiIds: string[]) => Promise<void>;
};

export const PbiLinkedPbisSection = ({
  projectId,
  currentPbiId,
  isLocked,
  linkedPbis,
  isUpdating,
  onUpdateLinkedPbis,
}: PbiLinkedPbisSectionProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const { data: backlog } = useProjectPbis(projectId);

  const outgoingLinkedIds = linkedPbis
    .filter((item) => item.direction.toUpperCase() === "OUTGOING")
    .map((item) => item.pbi.id);
  const outgoingSet = new Set(outgoingLinkedIds);

  const normalizedSearch = search.trim().toLowerCase();
  const candidatePbis = (backlog?.pbis ?? []).filter((candidate) => {
    if (candidate.id === currentPbiId) return false;
    if (outgoingSet.has(candidate.id)) return false;
    if (!normalizedSearch) return true;
    return (
      candidate.code.toLowerCase().includes(normalizedSearch) ||
      candidate.title.toLowerCase().includes(normalizedSearch)
    );
  });

  const handleLink = async (targetPbiId: string) => {
    if (isLocked || isUpdating) return;
    await onUpdateLinkedPbis([...outgoingLinkedIds, targetPbiId]);
    setSearch("");
    setIsOpen(false);
  };

  const handleUnlink = async (targetPbiId: string) => {
    if (isLocked || isUpdating) return;
    await onUpdateLinkedPbis(
      outgoingLinkedIds.filter((id) => id !== targetPbiId),
    );
  };

  return (
    <section className="space-y-3 border-t border-border pt-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link2Icon className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">
            {t("pbi.links.title")}
          </h2>
          <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-muted-foreground">
            {linkedPbis.length}
          </span>
        </div>

        <Popover
          open={isOpen}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setSearch("");
            setIsOpen(nextOpen);
          }}
        >
          <PopoverTrigger
            disabled={isLocked || isUpdating}
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLocked || isUpdating}
                className="h-auto gap-1.5 rounded-full border-border bg-white/[0.04] px-3 py-1 text-xs font-medium text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
              />
            }
          >
            <PlusIcon className="size-3.5" />
            <span>{t("pbi.links.addLink")}</span>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-80 rounded-xl border border-border bg-popover p-2 shadow-xl"
          >
            <div className="relative mb-2">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("pbi.links.searchPlaceholder")}
                aria-label={t("pbi.links.searchPlaceholder")}
                className="w-full rounded-lg border border-border bg-surface-inset py-1.5 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-foreground/25 focus:outline-none"
              />
            </div>

            <div className="max-h-60 space-y-1 overflow-y-auto">
              {candidatePbis.length === 0 ? (
                <div className="px-2.5 py-4 text-center text-xs text-muted-foreground">
                  {t("pbi.links.noCandidates")}
                </div>
              ) : (
                candidatePbis.map((candidate) => (
                  <button
                    key={candidate.id}
                    type="button"
                    disabled={isUpdating}
                    onClick={() => void handleLink(candidate.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-white/[0.06] disabled:opacity-50"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 font-mono text-[11px] font-medium text-muted-foreground">
                        {candidate.code}
                      </span>
                      <PbiStatusIcon
                        status={candidate.status}
                        className="shrink-0"
                      />
                      <span className="truncate text-foreground">
                        {candidate.title}
                      </span>
                    </div>
                    {candidate.isLocked && <PbiLockedBadge compact />}
                  </button>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {linkedPbis.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center text-xs text-muted-foreground">
          {t("pbi.links.empty")}
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {linkedPbis.map((item) => {
            const isOutgoing = item.direction.toUpperCase() === "OUTGOING";
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-elevated"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {isOutgoing ? (
                      <ArrowUpRightIcon className="size-3 text-info" />
                    ) : (
                      <ArrowDownLeftIcon className="size-3 text-emerald-400" />
                    )}
                    <span>
                      {isOutgoing
                        ? t("pbi.links.outgoing")
                        : t("pbi.links.incoming")}
                    </span>
                  </span>

                  <span className="shrink-0 rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                    {item.pbi.code}
                  </span>

                  <PbiStatusIcon
                    status={item.pbi.status}
                    className="shrink-0"
                  />

                  <Link
                    to={`/projects/${projectId}/pbis/${item.pbi.id}`}
                    className="truncate text-sm text-foreground transition-colors hover:text-accent hover:underline"
                  >
                    {item.pbi.title}
                  </Link>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.pbi.isLocked && <PbiLockedBadge compact />}
                  <PbiStatusBadge status={item.pbi.status} />
                  {isOutgoing && (
                    <button
                      type="button"
                      disabled={isLocked || isUpdating}
                      onClick={() => void handleUnlink(item.pbi.id)}
                      title={t("pbi.links.unlink")}
                      aria-label={t("pbi.links.unlinkAria", {
                        code: item.pbi.code,
                      })}
                      className="rounded p-1 text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-rose-400 disabled:pointer-events-none disabled:opacity-40"
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
