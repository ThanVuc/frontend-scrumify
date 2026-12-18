import { isValid, parse } from "date-fns";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";

const parseIsoDate = (value: string): Date | null => {
  const parsed = parse(value, "yyyy-MM-dd", new Date());
  if (isValid(parsed)) {
    return parsed;
  }
  const fallback = new Date(value);
  return isValid(fallback) ? fallback : null;
};

export const formatShortDate = (value: string, locale: string): string => {
  const date = parseIsoDate(value);
  if (!date) return value;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  }).format(date);
};

export const formatDateRange = (
  startDate: string,
  endDate: string,
  locale: string,
): string => {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end) {
    return `${startDate} – ${endDate}`;
  }

  const startLabel = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  }).format(start);

  const endLabel = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(end);

  return `${startLabel} – ${endLabel}`;
};

export const formatHours = (value: number): string => {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}h` : `${rounded.toFixed(1)}h`;
};

export const formatPercent = (value: number): string => {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded)
    ? `${rounded}%`
    : `${rounded.toFixed(1)}%`;
};

export const formatBiasHours = (value: number): string => {
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return "0h";
  const prefix = rounded > 0 ? "+" : "-";
  const abs = Math.abs(rounded);
  return `${prefix}${Number.isInteger(abs) ? abs : abs.toFixed(1)}h`;
};

export const getStatisticErrorCode = (error: unknown): string => {
  if (error instanceof ApiError) {
    return error.code;
  }
  if (error instanceof TypeError) {
    return CLIENT_ERROR_CODE.NETWORK_ERROR;
  }
  return CLIENT_ERROR_CODE.UNKNOWN_ERROR;
};
