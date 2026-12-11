import { useState } from "react";

const STORAGE_KEY_PREFIX = "scrumify:create-more";

const readStoredPreference = (storageKey: string, fallback: boolean): boolean => {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw === "true") return true;
    if (raw === "false") return false;
    return fallback;
  } catch {
    return fallback;
  }
};

export const useCreateMorePreference = (
  formKey: string,
  fallback = false,
): [boolean, (next: boolean) => void] => {
  const storageKey = `${STORAGE_KEY_PREFIX}:${formKey}`;
  const [createMore, setCreateMoreState] = useState<boolean>(() =>
    readStoredPreference(storageKey, fallback),
  );

  const setCreateMore = (next: boolean) => {
    setCreateMoreState(next);
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(storageKey, String(next));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  return [createMore, setCreateMore];
};
