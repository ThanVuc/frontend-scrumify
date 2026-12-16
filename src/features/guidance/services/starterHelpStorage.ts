const buildStorageKey = (projectId: string) =>
  `scrumify:starter-help-opened:${projectId}`;

export const isStarterHelpOpened = (projectId: string): boolean => {
  if (!projectId) return false;
  try {
    return window.localStorage.getItem(buildStorageKey(projectId)) === "true";
  } catch {
    return false;
  }
};

export const markStarterHelpOpened = (projectId: string): void => {
  if (!projectId) return;
  try {
    window.localStorage.setItem(buildStorageKey(projectId), "true");
  } catch {
    // Ignore storage quota or privacy mode errors
  }
};
