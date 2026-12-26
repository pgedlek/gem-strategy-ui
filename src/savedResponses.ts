// Last successful responses, kept in localStorage so a return visit has
// something to show while the server wakes up. Bump the version whenever a
// response type changes shape, so old entries are ignored.
const PREFIX = "gem:v1:";

export interface Saved<T> {
  savedAt: number;
  response: T;
}

// Storage can be blocked, full or hold broken JSON. Saving is only a
// convenience, so in all of those cases the app just carries on without it.
export function readSaved<T>(path: string): Saved<T> | null {
  try {
    const raw = localStorage.getItem(PREFIX + path);
    const saved = raw ? (JSON.parse(raw) as Saved<T>) : null;
    return saved?.savedAt && saved.response ? saved : null;
  } catch {
    return null;
  }
}

export function writeSaved<T>(path: string, response: T): void {
  try {
    localStorage.setItem(PREFIX + path, JSON.stringify({ savedAt: Date.now(), response }));
  } catch {
    // Not saved; the next visit loads from the server as usual.
  }
}

export function formatSavedAt(savedAt: number): string {
  return new Date(savedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
