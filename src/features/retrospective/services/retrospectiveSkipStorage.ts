const SKIP_KEY_PREFIX = "scrumify:retrospective:skipped";

const buildSkipKey = (sprintId: string): string =>
  `${SKIP_KEY_PREFIX}:${sprintId}`;

export const isRetrospectiveSkipped = (
  sprintId: string | undefined,
): boolean => {
  if (!sprintId || typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(buildSkipKey(sprintId)) === "1";
  } catch {
    return false;
  }
};

export const markRetrospectiveSkipped = (
  sprintId: string | undefined,
): void => {
  if (!sprintId || typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(buildSkipKey(sprintId), "1");
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

export const clearRetrospectiveSkipped = (
  sprintId: string | undefined,
): void => {
  if (!sprintId || typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(buildSkipKey(sprintId));
  } catch {
    // Ignore storage errors
  }
};
