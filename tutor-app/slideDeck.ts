// Pure slide logic: lesson topic or lesson plan -> a short teaching deck. No imports, so node can run it (checks/slides.js).
// Text keeps the site's light markup (**bold**, *italic*, ^{sup}, _{sub}); renderers turn it into runs, never raw HTML.

export type Slide = {
  kind: "title" | "hook" | "list" | "learn" | "words" | "example" | "solution" | "question" | "answer" | "tool" | "summary";
  title: string;
  sub?: string;
  bullets?: string[];
  body?: string;
  question?: string;
  answer?: string;
  answers?: string[];
  tool?: string;
  svg?: string;
  notes?: string;
};

export type Run = { text: string; b?: boolean; i?: boolean; sup?: boolean; sub?: boolean };

// Same four marks as TT.fmt in app.js, in the same order (bold before italic).
export function runs(s: string): Run[] {
  const out: Run[] = [];
  // Stars are italics only when the text inside has no space just inside them, and no letter, digit, _ or ) just before the opening star ("z* = ..." keeps its star).
  const re = /\*\*(.+?)\*\*|\*(\S(?:.*?\S)?)\*|\^\{(.+?)\}|_\{(.+?)\}/g;
  let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m[2] !== undefined && /[\w)]/.test(s[m.index - 1] || "")) { re.lastIndex = m.index + 1; continue; }
    if (m.index > last) out.push({ text: s.slice(last, m.index) });
    if (m[1] !== undefined) out.push(...runs(m[1]).map((r) => ({ ...r, b: true })));
    else if (m[2] !== undefined) out.push(...runs(m[2]).map((r) => ({ ...r, i: true })));
    else if (m[3] !== undefined) out.push({ text: m[3], sup: true });
    else out.push({ text: m[4], sub: true });
    last = re.lastIndex;
  }
  if (last < s.length) out.push({ text: s.slice(last) });
  return out;
}

export const MAX = 5;
export const chunk = <T>(xs: T[], n = MAX): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
  return out;
};

const str = (x: unknown) => (x === undefined || x === null ? "" : String(x).trim());
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const strs = (x: unknown) => arr(x).map(str).filter(Boolean);
const svgOf = (x: unknown) => (typeof x === "string" && x.trim().startsWith("<svg") ? x : undefined);
const cont = (title: string, i: number) => (i ? title + " (continued)" : title);

// A list split over as many slides as it needs, at most MAX bullets each.
function listSlides(kind: Slide["kind"], title: string, items: string[], notes?: string): Slide[] {
  return chunk(items).map((b, i) => ({ kind, title: cont(title, i), bullets: b, ...(notes && !i ? { notes } : {}) }));
}

// Questions for "your turn": one of each difficulty first, then more in order, up to `n`.
function pickQuestions(qs: any[], n = 6): any[] {
  const ok = qs.filter((q) => str(q?.q));
  const picked: any[] = [];
  for (const d of ["easy", "medium", "hard", "real"]) { const q = ok.find((x) => x.diff === d); if (q) picked.push(q); }
  for (const q of ok) if (picked.length < n && !picked.includes(q)) picked.push(q);
  return picked.slice(0, n);
}

export type TopicLike = { id?: string; title: string; data?: any };

export function topicSlides(t: TopicLike, course = "", toolName: (id: string) => string = (id) => id): Slide[] {
  const d = t.data ?? {};
  const tutor = d.tutor ?? {};
  const s: Slide[] = [];
  const goals = strs(tutor.goals);
  const plan = arr(tutor.plan).map((p) => (Array.isArray(p) ? str(p[0]) + " min: " + str(p[1]) : str(p))).filter(Boolean);
  s.push({ kind: "title", title: str(t.title) || "Lesson", sub: [course, str(d.strand)].filter(Boolean).join(" · "), notes: [goals.length ? "Goals: " + goals.join("; ") : "", plan.length ? "Plan: " + plan.join(" | ") : ""].filter(Boolean).join("\n") || undefined });
  if (str(d.hook)) s.push({ kind: "hook", title: "Think about it", body: str(d.hook), notes: "Take a few answers before teaching. No right or wrong yet." });
  if (goals.length) s.push(...listSlides("list", "Today we will learn", goals));
  if (strs(d.bigIdea).length) s.push(...listSlides("list", "Big ideas", strs(d.bigIdea)));
  for (const c of arr(d.learn) as any[]) {
    if (str(c?.h) || str(c?.p)) s.push({ kind: "learn", title: str(c?.h) || "Learn", body: str(c?.p) || undefined, svg: svgOf(c?.svg) });
  }
  const words = arr(d.words).filter((w) => Array.isArray(w) && str(w[0])).map((w: any) => str(w[0]) + (str(w[1]) ? " — " + str(w[1]) : ""));
  s.push(...listSlides("words", "Key words", words));
  const mistakes = strs(tutor.mistakes).join("\n");
  arr(d.examples).forEach((e: any, i) => {
    if (!str(e?.q)) return;
    const title = "Worked example " + (i + 1);
    s.push({ kind: "example", title, question: str(e.q), svg: svgOf(e.svg), notes: (i === 0 && mistakes ? "Watch for: " + mistakes : undefined) });
    const steps = strs(e.steps);
    const parts = steps.length ? chunk(steps) : [[]];
    parts.forEach((b, j) => {
      const last = j === parts.length - 1;
      s.push({ kind: "solution", title: cont(title + ": solution", j), bullets: b.length ? b : undefined, answer: last && str(e.answer) ? str(e.answer) : undefined, body: !b.length && !(last && str(e.answer)) ? "Work it through together." : undefined });
    });
  });
  const qs = pickQuestions(arr(d.questions));
  qs.forEach((q, i) => {
    const marking = arr(q.steps).map((x) => (Array.isArray(x) ? str(x[0]) + (x[1] ? " [" + str(x[1]) + "]" : "") : str(x))).filter(Boolean);
    const title = "Your turn " + (i + 1) + (q.diff ? " · " + str(q.diff) : "");
    s.push({ kind: "question", title, question: str(q.q), sub: q.marks ? str(q.marks) + (Number(q.marks) === 1 ? " mark" : " marks") : undefined, svg: svgOf(q.svg), answer: str(q.answer) || undefined, notes: ["Answer: " + (str(q.answer) || "—"), marking.length ? "Marks: " + marking.join("; ") : ""].filter(Boolean).join("\n") });
    s.push({ kind: "answer", title: title + ": answer", answer: str(q.answer) || "Discuss the answer together.", answers: marking.length ? marking.slice(0, MAX) : undefined });
  });
  for (const id of strs(d.tools)) s.push({ kind: "tool", title: "Try it: " + toolName(id), tool: id, body: "Open the interactive tool and explore it together." });
  const remember = strs(d.remember);
  s.push(...listSlides("summary", "Remember", remember.length ? remember : strs(d.bigIdea).length ? strs(d.bigIdea) : ["What did we learn today?"]));
  s.push({ kind: "summary", title: "Exit ticket", bullets: ["One thing I learned today…", "One thing I am still unsure about…", ...(words.length ? ["Explain one key word in your own words."] : [])], notes: strs(tutor.notes).join("\n") || undefined });
  return s;
}

export type PlanLike = {
  title: string; subject?: string; level?: string; minutes?: number;
  objectives?: string[]; steps?: { minutes: number; activity: string; materials?: string }[];
  exitCheck?: string; notes?: string; keyWords?: { term: string; meaning: string }[];
};

export function planSlides(p: PlanLike): Slide[] {
  const s: Slide[] = [];
  s.push({ kind: "title", title: str(p.title) || "Lesson", sub: [str(p.subject), str(p.level), p.minutes ? p.minutes + " min" : ""].filter(Boolean).join(" · "), notes: str(p.notes) || undefined });
  s.push(...listSlides("list", "Today we will learn", strs(p.objectives)));
  s.push(...listSlides("words", "Key words", arr(p.keyWords).filter((k: any) => str(k?.term)).map((k: any) => str(k.term) + (str(k.meaning) ? " — " + str(k.meaning) : ""))));
  const steps = arr(p.steps).filter((x: any) => str(x?.activity)) as { minutes: number; activity: string; materials?: string }[];
  s.push(...listSlides("list", "Lesson plan", steps.map((x) => (x.minutes ? x.minutes + " min · " : "") + str(x.activity))));
  steps.forEach((x, i) => s.push({ kind: "learn", title: "Step " + (i + 1) + (x.minutes ? " · " + x.minutes + " min" : ""), body: str(x.activity), bullets: str(x.materials) ? ["You need: " + str(x.materials)] : undefined }));
  if (str(p.exitCheck)) s.push({ kind: "question", title: "Exit ticket", question: str(p.exitCheck) });
  else s.push({ kind: "summary", title: "Exit ticket", bullets: ["One thing I learned today…", "One thing I am still unsure about…"] });
  return s;
}

// A slide with nothing to show (checked by checks/slides.js).
export const isEmpty = (x: Slide) => !x.title || !(x.sub || x.body || x.question || x.answer || x.tool || x.svg || (x.bullets && x.bullets.length) || (x.answers && x.answers.length) || x.kind === "title");

// Lesson pictures are inline SVG from the imported lessons; strip anything that could run.
export const cleanSvg = (svg: unknown) =>
  String(svg ?? "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|xlink:href)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "");
