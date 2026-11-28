export const getSafeRedirectPath = (state: unknown): string => {
  if (
    state &&
    typeof state === "object" &&
    "from" in state &&
    typeof state.from === "string"
  ) {
    const from = state.from;
    if (from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/auth")) {
      return from;
    }
  }

  return "/";
};
