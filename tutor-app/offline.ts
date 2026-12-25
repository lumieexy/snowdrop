// Lessons kept on this device for a home with no internet. Nothing is kept until a tutor asks for a course, and signing out removes it.
// Only lessons are kept: never accounts, students, homework or drawings. The pages themselves are kept by /sw.js.
const LIST = "snow-kept"; // course key -> when it was kept
const MAY = new Set(["users:me", "lessons:listCoursesForOwner", "lessons:listMyCourses", "lessons:courseTopics", "lessons:courseTitles", "lessons:topicInfo"]);

export const keptCourses = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(LIST) ?? "{}"); } catch { return {}; } };
export const isOn = () => Object.keys(keptCourses()).length > 0;
export const setKept = (list: Record<string, number>) => { if (Object.keys(list).length) localStorage.setItem(LIST, JSON.stringify(list)); else localStorage.removeItem(LIST); };

const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open(LIST, 1);
  r.onupgradeneeded = () => r.result.createObjectStore("answers");
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function rows<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  try {
    return await new Promise((ok, no) => {
      const t = db.transaction("answers", mode), r = f(t.objectStore("answers"));
      t.oncomplete = () => ok(r ? r.result : undefined); t.onerror = t.onabort = () => no(t.error);
    });
  } finally { db.close(); }
}
const key = (name: string, args: unknown) => name + JSON.stringify(args);
export type Answer = [name: string, args: unknown, value: unknown];
export const save = (list: Answer[]) => rows("readwrite", (s) => { for (const [n, a, v] of list) if (MAY.has(n)) s.put(v, key(n, a)); });
export const read = async (name: string, args: unknown): Promise<unknown> => (isOn() && MAY.has(name) ? rows("readonly", (s) => s.get(key(name, args))).catch(() => undefined) : undefined);
export const forgetCourse = async (courseKey: string) => {
  const list = keptCourses(); delete list[courseKey]; setKept(list);
  if (!Object.keys(list).length) return forgetAll();
  const has = JSON.stringify({ courseKey }).slice(1, -1); // topicInfo and the course lists all name the course first
  await rows("readwrite", (s) => { s.openCursor().onsuccess = (e) => { const c = (e.target as IDBRequest<IDBCursorWithValue | null>).result; if (c) { if (String(c.key).includes("{" + has)) c.delete(); c.continue(); } }; });
};
export async function forgetAll() {
  const had = isOn();
  setKept({});
  if (had) await Promise.allSettled([
    rows("readwrite", (s) => { s.clear(); }),
    (async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); })(),
    (async () => { for (const k of await caches.keys()) if (k.startsWith("snow-")) await caches.delete(k); })(),
  ]);
}
// Resolves once every page file is on the device.
export async function keepPages() {
  if (!("serviceWorker" in navigator) || !("indexedDB" in window)) throw new Error("This browser cannot keep lessons. Try Safari or Chrome, not a private window.");
  const reg = await navigator.serviceWorker.register("/sw.js");
  const w = reg.installing ?? reg.waiting;
  if (w && w.state !== "activated") await new Promise<void>((ok, no) => {
    const look = () => { if (w.state === "activated") ok(); else if (w.state === "redundant") no(new Error("The pages could not be kept. Check the internet and try again.")); };
    w.addEventListener("statechange", look); look();
  });
  void navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear it when space is short
}
