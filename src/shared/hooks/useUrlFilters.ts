import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

type FilterUpdates = Record<string, string | undefined | null>;

export const useUrlFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const getParam = useCallback(
    (key: string): string | undefined => {
      const value = searchParams.get(key);
      return value && value.length > 0 ? value : undefined;
    },
    [searchParams],
  );

  const getEnumParam = useCallback(
    <T extends string>(key: string, allowed: readonly T[]): T | undefined => {
      const value = searchParams.get(key);
      if (!value) return undefined;
      return allowed.includes(value as T) ? (value as T) : undefined;
    },
    [searchParams],
  );

  const setParams = useCallback(
    (updates: FilterUpdates, options?: { replace?: boolean }) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(updates)) {
            if (value === undefined || value === null || value === "") {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          }
          return next;
        },
        { replace: options?.replace ?? true },
      );
    },
    [setSearchParams],
  );

  return {
    searchParams,
    getParam,
    getEnumParam,
    setParams,
  };
};
