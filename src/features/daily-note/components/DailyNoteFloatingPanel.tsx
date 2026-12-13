import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { addDays, format, isValid, parse, subDays } from "date-fns";
import {
  AlertCircleIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Loader2Icon,
  NotebookPenIcon,
  XIcon,
} from "lucide-react";
import { ApiErrorState, MarkdownEditor } from "@/components/common";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { useDailyNote, useUpsertDailyNote } from "../hooks";
import type { DailyNoteResponse } from "../types";

const ISO_DATE_FORMAT = "yyyy-MM-dd";
const AUTO_SAVE_DEBOUNCE_MS = 800;

const getTodayIsoDate = (): string => format(new Date(), ISO_DATE_FORMAT);

const shiftIsoDate = (isoDate: string, deltaDays: number): string => {
  const parsed = parse(isoDate, ISO_DATE_FORMAT, new Date());
  if (!isValid(parsed)) {
    return getTodayIsoDate();
  }
  const shifted = deltaDays < 0 ? subDays(parsed, Math.abs(deltaDays)) : addDays(parsed, deltaDays);
  return format(shifted, ISO_DATE_FORMAT);
};

const formatSavedTime = (isoTimestamp: string | null, locale: string): string | null => {
  if (!isoTimestamp) return null;
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
};

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

type DailyNoteEditorProps = {
  projectId: string;
  noteDate: string;
  initialNote: DailyNoteResponse;
  onConflictReload: () => Promise<void>;
};

const DailyNoteEditor = ({
  projectId,
  noteDate,
  initialNote,
  onConflictReload,
}: DailyNoteEditorProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const upsertMutation = useUpsertDailyNote(projectId, noteDate);

  const [whatWeDid, setWhatWeDid] = useState(initialNote.whatWeDid);
  const [whatsNext, setWhatsNext] = useState(initialNote.whatsNext);
  const [saveState, setSaveState] = useState<SaveState>(
    initialNote.updatedAt ? "saved" : "idle",
  );
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(
    initialNote.updatedAt,
  );

  const versionRef = useRef(initialNote.version);
  const inFlightRef = useRef(false);
  const pendingResaveRef = useRef(false);
  const latestDraftRef = useRef({
    whatWeDid: initialNote.whatWeDid,
    whatsNext: initialNote.whatsNext,
  });
  const lastSavedDraftRef = useRef({
    whatWeDid: initialNote.whatWeDid,
    whatsNext: initialNote.whatsNext,
  });
  const debounceTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const executeSave = async () => {
    if (inFlightRef.current) {
      pendingResaveRef.current = true;
      return;
    }

    const draft = latestDraftRef.current;
    if (
      draft.whatWeDid === lastSavedDraftRef.current.whatWeDid &&
      draft.whatsNext === lastSavedDraftRef.current.whatsNext
    ) {
      if (isMountedRef.current) {
        setSaveState(lastUpdatedAt ? "saved" : "idle");
      }
      return;
    }

    inFlightRef.current = true;
    if (isMountedRef.current) {
      setSaveState("saving");
    }

    try {
      const saved = await upsertMutation.mutateAsync({
        whatWeDid: draft.whatWeDid,
        whatsNext: draft.whatsNext,
        version: versionRef.current,
      });

      versionRef.current = saved.version;
      lastSavedDraftRef.current = {
        whatWeDid: draft.whatWeDid,
        whatsNext: draft.whatsNext,
      };

      if (isMountedRef.current) {
        setLastUpdatedAt(saved.updatedAt);
        if (!pendingResaveRef.current) {
          setSaveState("saved");
        }
      }
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.status === 409 || err.code === "daily_note.note.version_conflict")
      ) {
        pendingResaveRef.current = false;
        if (debounceTimerRef.current !== null) {
          window.clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = null;
        }
        toast.add({
          title: t("dailyNote.conflictTitle"),
          description: t("dailyNote.conflictDescription"),
          type: "warning",
        });
        await onConflictReload();
        return;
      }

      if (isMountedRef.current) {
        setSaveState("error");
      }
    } finally {
      inFlightRef.current = false;
      if (pendingResaveRef.current && isMountedRef.current) {
        pendingResaveRef.current = false;
        void executeSave();
      }
    }
  };

  const scheduleSave = (nextWhatWeDid: string, nextWhatsNext: string) => {
    latestDraftRef.current = {
      whatWeDid: nextWhatWeDid,
      whatsNext: nextWhatsNext,
    };
    setSaveState("dirty");

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      void executeSave();
    }, AUTO_SAVE_DEBOUNCE_MS);
  };

  const handleRetrySave = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    void executeSave();
  };

  const savedTimeLabel = formatSavedTime(lastUpdatedAt, locale);

  return (
    <>
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
        <div className="space-y-1.5">
          <label
            htmlFor="daily-note-what-we-did"
            className="flex items-center gap-2 text-xs font-semibold text-foreground"
          >
            <span className="size-2 rounded-full bg-emerald-400" />
            <span>{t("dailyNote.whatWeDidTitle")}</span>
          </label>
          <MarkdownEditor
            id="daily-note-what-we-did"
            value={whatWeDid}
            onChange={(next) => {
              setWhatWeDid(next);
              scheduleSave(next, whatsNext);
            }}
            placeholder={t("dailyNote.whatWeDidPlaceholder")}
            ariaLabel={t("dailyNote.whatWeDidTitle")}
            className="min-h-[112px] max-h-48 w-full overflow-y-auto rounded-xl border border-border bg-surface-inset px-3 py-2 text-xs leading-relaxed text-foreground transition-colors focus-within:border-emerald-500/50"
            editorClassName="min-h-[96px]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="daily-note-whats-next"
            className="flex items-center gap-2 text-xs font-semibold text-foreground"
          >
            <span className="size-2 rounded-full bg-sky-400" />
            <span>{t("dailyNote.whatsNextTitle")}</span>
          </label>
          <MarkdownEditor
            id="daily-note-whats-next"
            value={whatsNext}
            onChange={(next) => {
              setWhatsNext(next);
              scheduleSave(whatWeDid, next);
            }}
            placeholder={t("dailyNote.whatsNextPlaceholder")}
            ariaLabel={t("dailyNote.whatsNextTitle")}
            className="min-h-[112px] max-h-48 w-full overflow-y-auto rounded-xl border border-border bg-surface-inset px-3 py-2 text-xs leading-relaxed text-foreground transition-colors focus-within:border-sky-500/50"
            editorClassName="min-h-[96px]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border bg-surface-inset/60 px-4 py-2 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5">
          {saveState === "saving" && (
            <>
              <Loader2Icon className="size-3 animate-spin text-info" />
              <span>{t("dailyNote.status.saving")}</span>
            </>
          )}
          {saveState === "saved" && (
            <>
              <CheckIcon className="size-3 text-emerald-400" />
              <span>
                {savedTimeLabel
                  ? t("dailyNote.status.savedAt", { time: savedTimeLabel })
                  : t("dailyNote.status.saved")}
              </span>
            </>
          )}
          {saveState === "dirty" && (
            <span>{t("dailyNote.status.dirty")}</span>
          )}
          {saveState === "idle" && (
            <span>{t("dailyNote.status.idle")}</span>
          )}
          {saveState === "error" && (
            <span className="inline-flex items-center gap-1 text-destructive">
              <AlertCircleIcon className="size-3" />
              <span>{t("dailyNote.status.error")}</span>
            </span>
          )}
        </div>

        {saveState === "error" && (
          <button
            type="button"
            onClick={handleRetrySave}
            className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
          >
            {t("dailyNote.retry")}
          </button>
        )}
      </div>
    </>
  );
};

type DailyNoteFloatingPanelProps = {
  projectId: string;
  open: boolean;
  onClose: () => void;
};

export const DailyNoteFloatingPanel = ({
  projectId,
  open,
  onClose,
}: DailyNoteFloatingPanelProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("vi") ? "vi-VN" : "en-US";
  const todayIso = getTodayIsoDate();

  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [conflictReloadKey, setConflictReloadKey] = useState(0);

  const { data, isLoading, isError, error, refetch } = useDailyNote(
    projectId,
    selectedDate,
    true,
  );

  const errorCode =
    error instanceof ApiError
      ? error.code
      : error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const handleConflictReload = async () => {
    await refetch();
    setConflictReloadKey((prev) => prev + 1);
  };

  return (
    <aside
      aria-label={t("dailyNote.title")}
      className={cn(
        "fixed top-14 right-4 z-40 flex max-h-[calc(100vh-4.5rem)] w-[min(calc(100vw-2rem),420px)] flex-col overflow-hidden rounded-2xl border border-border bg-modal shadow-2xl",
        !open && "hidden",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg border border-accent/30 bg-accent/15 text-info">
            <NotebookPenIcon className="size-3.5" />
          </div>
          <span className="text-sm font-semibold text-foreground">
            {t("dailyNote.title")}
          </span>
          <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {t("dailyNote.sharedBadge")}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          title={t("dailyNote.close")}
          aria-label={t("dailyNote.close")}
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface/50 px-4 py-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setSelectedDate((prev) => shiftIsoDate(prev, -1))}
            title={t("dailyNote.prevDay")}
            aria-label={t("dailyNote.prevDay")}
            className="text-muted-foreground hover:text-foreground"
          >
            <ChevronLeftIcon className="size-3.5" />
          </Button>

          <DatePicker
            value={selectedDate}
            onChange={(next) => {
              if (next) setSelectedDate(next);
            }}
            ariaLabel={t("dailyNote.selectDate")}
            locale={locale}
            align="start"
            className="h-7 px-2.5 text-xs"
          />

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setSelectedDate((prev) => shiftIsoDate(prev, 1))}
            title={t("dailyNote.nextDay")}
            aria-label={t("dailyNote.nextDay")}
            className="text-muted-foreground hover:text-foreground"
          >
            <ChevronRightIcon className="size-3.5" />
          </Button>
        </div>

        {selectedDate !== todayIso && (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setSelectedDate(todayIso)}
            className="h-6 rounded-md border-border bg-surface-elevated px-2 text-[11px] font-medium text-foreground-secondary hover:text-foreground"
          >
            {t("dailyNote.today")}
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-4 p-4">
          <Skeleton className="h-28 w-full rounded-xl bg-white/[0.06]" />
          <Skeleton className="h-28 w-full rounded-xl bg-white/[0.06]" />
        </div>
      )}

      {!isLoading && (isError || !data) && (
        <div className="p-4">
          <ApiErrorState
            title={t("dailyNote.loadErrorTitle")}
            errorCode={errorCode}
            onRetry={() => refetch()}
          />
        </div>
      )}

      {!isLoading && !isError && data && (
        <DailyNoteEditor
          key={`${selectedDate}-${conflictReloadKey}`}
          projectId={projectId}
          noteDate={selectedDate}
          initialNote={data}
          onConflictReload={handleConflictReload}
        />
      )}
    </aside>
  );
};
