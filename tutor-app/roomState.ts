// Unsaved work kept in localStorage, so a tab change or refresh does not lose it. Pure apart from localStorage, which may be blocked or full.
export const draftKey = (kind: string, id: string) => `snowdrop-draft:${kind}:${id}`;

export function readDraft<T>(key: string): T | null {
  try {
    const s = globalThis.localStorage?.getItem(key);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
}

// A kept draft is used only if it was made from the same saved version (its stamp); otherwise the saved version is used.
export function keptFor<T extends { stamp?: string }>(kept: T | null, stamp: string): T | null {
  return kept && kept.stamp === stamp ? kept : null;
}

export function writeDraft(key: string, value: unknown): void {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Blocked or full storage: the draft is simply not kept.
  }
}

export function clearDraft(key: string): void {
  try {
    globalThis.localStorage?.removeItem(key);
  } catch {
    // Blocked storage: nothing to clear.
  }
}

// Shown before a delete. Each says what is lost.
export const deleteSetText = (title: string) =>
  `Delete the set "${title}"? Every student's answers and marks for it are deleted for good, and it is taken off their homework. This cannot be undone.`;
export const deletePlanText = (title: string) =>
  `Delete the lesson plan "${title}"? Its steps, goals and key words are deleted for good, and any sharing ends. This cannot be undone.`;
export const deleteQuestionText = () =>
  "Delete this question from your bank? It cannot be undone. Sets already made from it keep their own copy, so students' answers and marks are not affected.";
// Plain keys (a sign-in token). Blocked storage gives null or false, never a crash.
export function storeGet(key: string): string | null {
  try { return globalThis.localStorage?.getItem(key) ?? null; } catch { return null; }
}
export function storeSet(key: string, value: string): boolean {
  try { globalThis.localStorage?.setItem(key, value); return true; } catch { return false; }
}
export function storeRemove(key: string): void {
  try { globalThis.localStorage?.removeItem(key); } catch { /* blocked storage: nothing to remove */ }
}
