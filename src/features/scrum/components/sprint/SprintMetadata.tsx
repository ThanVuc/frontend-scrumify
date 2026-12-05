import { differenceInCalendarDays, format, isValid, parse } from "date-fns";
import { SPRINT_STATUS, type SprintStatus } from "../../types";

const ISO_DATE_FORMAT = "yyyy-MM-dd";

export const SPRINT_STATUS_OPTIONS: readonly SprintStatus[] = [
  SPRINT_STATUS.ACTIVE,
  SPRINT_STATUS.PLANNED,
  SPRINT_STATUS.COMPLETED,
];

export const normalizeSprintStatus = (status?: string): SprintStatus => {
  const normalized = status?.trim().toUpperCase();
  if (normalized === SPRINT_STATUS.ACTIVE) return SPRINT_STATUS.ACTIVE;
  if (normalized === SPRINT_STATUS.COMPLETED) return SPRINT_STATUS.COMPLETED;
  return SPRINT_STATUS.PLANNED;
};

export const parseSprintIsoDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const parsed = parse(value, ISO_DATE_FORMAT, new Date());
  return isValid(parsed) ? parsed : null;
};

export const formatSprintDate = (
  value: string | null | undefined,
  locale: string,
): string | null => {
  const parsed = parseSprintIsoDate(value);
  if (!parsed) return null;

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
};

export const formatSprintDateRange = (
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  locale: string,
): string | null => {
  const start = parseSprintIsoDate(startDate);
  const end = parseSprintIsoDate(endDate);

  if (!start && !end) return null;
  if (start && !end) return formatSprintDate(startDate, locale);
  if (!start && end) return formatSprintDate(endDate, locale);

  if (start && end) {
    const sameYear = start.getFullYear() === end.getFullYear();
    const startText = new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      ...(sameYear ? {} : { year: "numeric" }),
    }).format(start);
    const endText = new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(end);
    return `${startText} – ${endText}`;
  }

  return null;
};

export const getSprintDaysLeft = (endDate?: string | null): number | null => {
  const end = parseSprintIsoDate(endDate);
  if (!end) return null;
  return Math.max(0, differenceInCalendarDays(end, new Date()));
};

export const getSprintDayProgress = (
  startDate?: string | null,
  endDate?: string | null,
): { current: number; total: number } | null => {
  const start = parseSprintIsoDate(startDate);
  const end = parseSprintIsoDate(endDate);
  if (!start || !end) return null;

  const total = Math.max(1, differenceInCalendarDays(end, start) + 1);
  const elapsed = differenceInCalendarDays(new Date(), start) + 1;
  const current = Math.min(total, Math.max(1, elapsed));
  return { current, total };
};

export const getDefaultSprintDates = (weeks = 2): {
  startDate: string;
  endDate: string;
} => {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() + weeks * 7 - 1);
  return {
    startDate: format(today, ISO_DATE_FORMAT),
    endDate: format(end, ISO_DATE_FORMAT),
  };
};
