// Local persistence layer.
//
// Progress is stored in the browser's localStorage so it survives page reloads,
// redeploys, and closing the tab. localStorage is scoped to the device/browser,
// so the Export / Import buttons let you snapshot everything to a JSON file and
// restore it on another machine (or after clearing browser data). That keeps your
// data safe even if the browser cache is wiped.

export const PROGRESS_KEY = "perfeng-roadmap-progress-v1";
export const LOG_KEY = "perfeng-daily-log-v1";
export const BACKUP_VERSION = 1;

export function loadJSON(key, fallback) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

export function buildBackup(progressArray, logEntries) {
  return {
    app: "performance-lab",
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    progress: progressArray,
    log: logEntries,
  };
}

// Returns { progress: string[], log: object[] } or null if the file is invalid.
export function parseBackup(text) {
  try {
    const data = JSON.parse(text);
    const progress = Array.isArray(data.progress) ? data.progress.filter((x) => typeof x === "string") : [];
    const log = Array.isArray(data.log)
      ? data.log.filter((e) => e && typeof e.date === "string")
      : [];
    return { progress, log };
  } catch (e) {
    return null;
  }
}
