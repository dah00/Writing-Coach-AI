// Small per-browser preferences, stored in localStorage (prototype only).
// localStorage can throw (private mode, blocked storage), so every access is in try/catch,
// and the app falls back to the default behavior.

const SKIP_START_TIPS_KEY = "writing-coach:skip-start-tips";

export function getSkipStartTips(): boolean {
  try {
    return window.localStorage.getItem(SKIP_START_TIPS_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSkipStartTips(skip: boolean): void {
  try {
    if (skip) {
      window.localStorage.setItem(SKIP_START_TIPS_KEY, "true");
    } else {
      window.localStorage.removeItem(SKIP_START_TIPS_KEY);
    }
  } catch {
    // Not saved. The tips will show again next time; that's acceptable.
  }
}
