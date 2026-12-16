import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  CheckSquareIcon,
  CompassIcon,
  FileEditIcon,
  FileTextIcon,
  FlagIcon,
  GaugeIcon,
  GitPullRequestIcon,
  HelpCircleIcon,
  LayersIcon,
  LightbulbIcon,
  ListChecksIcon,
  ListIcon,
  MessageSquareIcon,
  PackageIcon,
  PlayCircleIcon,
  PresentationIcon,
  RepeatIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TimerIcon,
  UsersIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  SCRUM_HELP_GROUPS,
  SCRUM_HELP_TOPICS,
  SCRUM_HELP_TOPICS_BY_ID,
} from "../data";
import { useScrumHelpContext } from "../hooks";
import type { ScrumHelpCategory, ScrumHelpTopicId } from "../types";

const CATEGORY_BADGE_MAP: Record<
  ScrumHelpCategory,
  {
    className: string;
    labelKey:
      | "scrumHelp.categories.scrumGuide"
      | "scrumHelp.categories.scrumifyConvention"
      | "scrumHelp.categories.practicalTrick";
    showLightbulb?: boolean;
  }
> = {
  SCRUM_GUIDE: {
    className: "border-sky-500/30 bg-sky-500/10 text-sky-400",
    labelKey: "scrumHelp.categories.scrumGuide",
  },
  SCRUMIFY_CONVENTION: {
    className: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    labelKey: "scrumHelp.categories.scrumifyConvention",
  },
  PRACTICAL_TRICK: {
    className: "border-violet-500/30 bg-violet-500/10 text-violet-400",
    labelKey: "scrumHelp.categories.practicalTrick",
    showLightbulb: true,
  },
};

const TOPIC_ICON_MAP: Record<ScrumHelpTopicId, LucideIcon> = {
  "scrum-overview": BookOpenIcon,
  "scrum-roles": UsersIcon,
  "scrum-events": RepeatIcon,
  "scrum-artifacts": PackageIcon,
  "product-backlog": ListIcon,
  "product-backlog-item": LayersIcon,
  epics: LayersIcon,
  "story-points": GaugeIcon,
  "sprint-planning": CalendarIcon,
  "sprint-goal": FlagIcon,
  "active-sprint": PlayCircleIcon,
  tasks: CheckSquareIcon,
  "daily-scrum": CompassIcon,
  "daily-checkin-note": FileEditIcon,
  increment: PackageIcon,
  "sprint-review": PresentationIcon,
  "sprint-retrospective": SparklesIcon,
  "user-story-template": FileTextIcon,
  "acceptance-criteria": ListChecksIcon,
  "definition-of-done": ShieldCheckIcon,
  "task-sizing-rule": TimerIcon,
  "fibonacci-estimation": GaugeIcon,
  "standup-3-questions": MessageSquareIcon,
  "pr-and-code-review": GitPullRequestIcon,
};

type ScrumHelpPanelProps = {
  open: boolean;
  onClose: () => void;
};

export const ScrumHelpPanel = ({ open, onClose }: ScrumHelpPanelProps) => {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const context = useScrumHelpContext();
  const lang = i18n.language.startsWith("vi") ? "vi" : "en";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOverride, setSelectedOverride] = useState<{
    pathname: string;
    topicId: ScrumHelpTopicId;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeTopicId =
    selectedOverride && selectedOverride.pathname === pathname
      ? selectedOverride.topicId
      : context.defaultTopicId;

  const activeTopic = SCRUM_HELP_TOPICS_BY_ID[activeTopicId];
  const activeContent = activeTopic.content[lang];
  const defaultTopicContent =
    SCRUM_HELP_TOPICS_BY_ID[context.defaultTopicId].content[lang];

  const isRelevant = context.relevantTopicIds.includes(activeTopicId);
  const isExploringDifferentTopic = activeTopicId !== context.defaultTopicId;

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredTopicsByGroup = SCRUM_HELP_GROUPS.map((group) => {
    const items = SCRUM_HELP_TOPICS.filter((topic) => {
      if (topic.groupId !== group.id) return false;
      if (!normalizedSearch) return true;
      const content = topic.content[lang];
      return (
        content.title.toLowerCase().includes(normalizedSearch) ||
        content.summary.toLowerCase().includes(normalizedSearch)
      );
    });
    return { group, items };
  }).filter((entry) => entry.items.length > 0);

  const selectTopic = (topicId: ScrumHelpTopicId) => {
    setSelectedOverride({ pathname, topicId });
  };

  return (
    <aside
      aria-label={t("scrumHelp.title")}
      className="fixed top-14 right-4 z-40 flex max-h-[calc(100vh-4.5rem)] w-[min(calc(100vw-2rem),760px)] flex-col overflow-hidden rounded-2xl border border-border bg-modal shadow-2xl"
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border bg-modal px-5 py-3.5">
        <div className="flex flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <HelpCircleIcon className="size-4.5 text-accent" />
            <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
              {t("scrumHelp.title")}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/15 px-2 py-0.5 text-[10.5px] font-medium text-accent">
              <span className="size-1.5 rounded-full bg-accent" />
              <span>
                {t("scrumHelp.contextPrefix")}: {t(context.contextLabelKey)}
              </span>
            </span>
          </div>
          <p className="pl-[26px] text-xs text-muted-foreground">
            {t("scrumHelp.subtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          title={t("scrumHelp.close")}
          aria-label={t("scrumHelp.close")}
          className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="border-b border-border bg-surface px-4 py-2.5 md:hidden">
        <label htmlFor="scrum-help-mobile-select" className="sr-only">
          {t("scrumHelp.selectTopic")}
        </label>
        <select
          id="scrum-help-mobile-select"
          value={activeTopicId}
          onChange={(event) =>
            selectTopic(event.target.value as ScrumHelpTopicId)
          }
          className="w-full rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs text-foreground focus:border-accent focus:outline-none"
        >
          {SCRUM_HELP_TOPICS.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.content[lang].title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
        <div className="hidden min-h-0 flex-col border-r border-border bg-surface/60 md:col-span-4 md:flex">
          <div className="shrink-0 border-b border-border p-3">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t("scrumHelp.searchPlaceholder")}
                aria-label={t("scrumHelp.searchPlaceholder")}
                className="w-full rounded-lg border border-border bg-surface-inset py-1.5 pr-7 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  title={t("scrumHelp.clearSearch")}
                  aria-label={t("scrumHelp.clearSearch")}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <XIcon className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          <nav
            aria-label={t("scrumHelp.topicsNavAria")}
            className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-2.5"
          >
            {filteredTopicsByGroup.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-3 py-6 text-center">
                <SearchIcon className="size-5 text-muted-foreground" />
                <p className="text-xs font-medium text-foreground-secondary">
                  {t("scrumHelp.emptySearchTitle")}
                </p>
                <p className="text-[11px] leading-snug text-muted-foreground">
                  {t("scrumHelp.emptySearchHint")}
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-1 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-[11px] text-foreground hover:bg-white/[0.08]"
                >
                  {t("scrumHelp.clearSearch")}
                </button>
              </div>
            ) : (
              filteredTopicsByGroup.map(({ group, items }) => (
                <div key={group.id} className="flex flex-col gap-0.5">
                  <div className="px-2 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t(group.labelKey)}
                  </div>
                  {items.map((topic) => {
                    const Icon = TOPIC_ICON_MAP[topic.id];
                    const isActive = topic.id === activeTopicId;
                    const topicRelevant = context.relevantTopicIds.includes(
                      topic.id,
                    );

                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => selectTopic(topic.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-md border-l-2 px-2.5 py-1.5 text-left text-xs transition-colors",
                          isActive
                            ? "border-accent bg-accent/15 font-medium text-foreground"
                            : "border-transparent text-foreground-secondary hover:bg-surface-elevated hover:text-foreground",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon
                            className={cn(
                              "size-3.5 shrink-0",
                              isActive ? "text-accent" : "text-muted-foreground",
                            )}
                          />
                          <span className="truncate">
                            {topic.content[lang].title}
                          </span>
                        </span>
                        {topicRelevant && (
                          <span
                            className="size-1.5 shrink-0 rounded-full bg-emerald-400"
                            title={t("scrumHelp.relevantDotTitle")}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </nav>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto bg-modal px-6 py-5 md:col-span-8">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium",
                    CATEGORY_BADGE_MAP[activeTopic.category].className,
                  )}
                >
                  {CATEGORY_BADGE_MAP[activeTopic.category].showLightbulb && (
                    <LightbulbIcon className="size-3" />
                  )}
                  <span>
                    {t(CATEGORY_BADGE_MAP[activeTopic.category].labelKey)}
                  </span>
                </span>

                {isRelevant && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-400">
                    <SparklesIcon className="size-3" />
                    <span>{t("scrumHelp.relevantBadge")}</span>
                  </span>
                )}
              </div>

              {isExploringDifferentTopic && (
                <button
                  type="button"
                  onClick={() => selectTopic(context.defaultTopicId)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  <ArrowLeftIcon className="size-3" />
                  <span>
                    {t("scrumHelp.backToContext", {
                      topic: defaultTopicContent.title,
                    })}
                  </span>
                </button>
              )}
            </div>

            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              {activeContent.title}
            </h3>
            <p className="text-[13px] leading-relaxed text-foreground-secondary">
              {activeContent.summary}
            </p>
          </div>

          <div className="flex flex-col gap-1 border-t border-border/60 pt-3.5">
            <h4 className="text-xs font-semibold text-foreground">
              {t("scrumHelp.sections.whatIsIt")}
            </h4>
            <p className="text-[12.5px] leading-relaxed text-foreground-secondary">
              {activeContent.whatIsIt}
            </p>
          </div>

          <div className="flex flex-col gap-1 border-t border-border/60 pt-3.5">
            <h4 className="text-xs font-semibold text-foreground">
              {t("scrumHelp.sections.whyItMatters")}
            </h4>
            <p className="text-[12.5px] leading-relaxed text-foreground-secondary">
              {activeContent.whyItMatters}
            </p>
          </div>

          <div className="flex flex-col gap-1 border-t border-border/60 pt-3.5">
            <h4 className="text-xs font-semibold text-foreground">
              {t("scrumHelp.sections.howWeUseIt")}
            </h4>
            <p className="text-[12.5px] leading-relaxed text-foreground-secondary">
              {activeContent.howWeUseIt}
            </p>
          </div>

          {activeContent.scrumifyNote && (
            <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5">
              <div className="mb-1 text-[11px] font-semibold text-amber-400">
                {t("scrumHelp.sections.scrumifyNote")}
              </div>
              <p className="text-xs leading-relaxed text-amber-100/90">
                {activeContent.scrumifyNote}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2 border-t border-border/60 pt-3.5">
            <h4 className="text-xs font-semibold text-foreground">
              {t("scrumHelp.sections.practicalExample")}
            </h4>
            <div className="flex items-start gap-2.5 rounded-lg border border-border bg-surface-inset px-3.5 py-2.5">
              <FlagIcon className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
              <p className="text-xs leading-relaxed text-foreground-secondary">
                {activeContent.example}
              </p>
            </div>
          </div>

          {activeTopic.relatedTopicIds.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-border/60 pt-3.5">
              <h4 className="text-xs font-semibold text-muted-foreground">
                {t("scrumHelp.sections.relatedConcepts")}
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                {activeTopic.relatedTopicIds.map((relatedId) => {
                  const relatedTopic = SCRUM_HELP_TOPICS_BY_ID[relatedId];
                  if (!relatedTopic) return null;
                  return (
                    <button
                      key={relatedId}
                      type="button"
                      onClick={() => selectTopic(relatedId)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-[11.5px] font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground"
                    >
                      <span>{relatedTopic.content[lang].title}</span>
                      <ArrowRightIcon className="size-3 text-muted-foreground" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
