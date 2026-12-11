const SESSION_KEY_PREFIX = "scrumify:daily-checkin:completed";

export const getUtcTodayDate = (): string =>
  new Date().toISOString().slice(0, 10);

const buildSessionKey = (
  userId: string,
  sprintId: string,
  utcDate: string,
): string => `${SESSION_KEY_PREFIX}:${userId}:${sprintId}:${utcDate}`;

export const isDailyCheckinCompletedInSession = (
  userId: string | undefined,
  sprintId: string | undefined,
  utcDate = getUtcTodayDate(),
): boolean => {
  if (!userId || !sprintId || typeof window === "undefined") {
    return false;
  }

  try {
    return (
      window.sessionStorage.getItem(buildSessionKey(userId, sprintId, utcDate)) ===
      "1"
    );
  } catch {
    return false;
  }
};

export const markDailyCheckinCompletedInSession = (
  userId: string | undefined,
  sprintId: string | undefined,
  checkinDate?: string,
): void => {
  if (!userId || !sprintId || typeof window === "undefined") {
    return;
  }

  const dateKey = checkinDate || getUtcTodayDate();
  try {
    window.sessionStorage.setItem(
      buildSessionKey(userId, sprintId, dateKey),
      "1",
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};
