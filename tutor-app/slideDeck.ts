// Pure slide logic: lesson topic or lesson plan -> a short teaching deck. No imports, so node can run it (checks/slides.js).
// Text keeps the site's light markup (**bold**, *italic*, ^{sup}, _{sub}); renderers turn it into runs, never raw HTML.

export type ToolLevel = 1 | 2 | 3 | 4; // 4 is Expert (tools with missions)
// Topic data toolQs[toolId]: opts[0] is the right answer; the viewer shuffles the order.
export type ToolQ = { q: string; opts: string[]; why?: string };
// Topic data may carry toolLevel (1, 2 or 3); anything else means the tool keeps its own default.
export function toolLevelOf(d: any): ToolLevel | undefined {
  const n = Number(d?.toolLevel);
  return n === 1 || n === 2 || n === 3 || n === 4 ? n : undefined;
}

export type Slide = {
  kind: "title" | "hook" | "list" | "learn" | "words" | "example" | "solution" | "question" | "answer" | "tool" | "summary" | "score";
  title: string;
  sub?: string;
  bullets?: string[];
  numbered?: true; // the bullets are steps in order
  body?: string;
  question?: string;
  answer?: string;
  answers?: string[];
  choices?: string[]; // multiple choice: four options, A to D
  correct?: number; // multiple choice: index of the right option
  tool?: string;
  toolLevel?: ToolLevel; // tool slides: the Level the tool opens at (1 Easy, 2 Medium, 3 Hard)
  toolQs?: ToolQ[]; // tool slides: this lesson's own questions for the tool, shown above it
  toolMissions?: string[]; // tool slides: the Expert missions this lesson shows, in this order (titles)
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

export type Mcq = { question: string; choices: string[]; correct: number; svg?: string };
const LETTERS = ["A", "B", "C", "D"];

// Multiple choice: the text ends with four lines "A. ...", "B. ...", "C. ...", "D. ..." and the answer starts "B. ...". Anything else is not.
export function mcqOf(q: any): Mcq | null {
  const lines = str(q?.q).split("\n").map((l) => l.trim());
  if (lines.length < 5) return null;
  const choices: string[] = [];
  for (let i = 0; i < 4; i++) {
    const m = lines[lines.length - 4 + i].match(new RegExp("^" + LETTERS[i] + "\\. (.+)$"));
    if (!m) return null;
    choices.push(m[1].trim());
  }
  const question = lines.slice(0, -4).join("\n").trim();
  const a = str(q?.answer).match(/^([ABCD])\. \S/);
  if (!question || !a) return null;
  const svg = svgOf(q?.svg);
  return { question, choices, correct: LETTERS.indexOf(a[1]), ...(svg ? { svg } : {}) };
}

// A card whose text is only lines starting "• " is a bullet list. Returns null for any other text.
export function bulletsOf(p: unknown): string[] | null {
  const lines = str(p).split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length || !lines.every((l) => l.startsWith("• "))) return null;
  return lines.map((l) => l.slice(2).trim()).filter(Boolean);
}

// Bullets in slides of at most 4 bullets and about 330 characters.
function bulletGroups(items: string[]): string[][] {
  const out: string[][] = [];
  let cur: string[] = [], len = 0;
  for (const b of items) {
    if (cur.length && (cur.length >= 4 || len + b.length > 330)) { out.push(cur); cur = []; len = 0; }
    cur.push(b); len += b.length;
  }
  if (cur.length) out.push(cur);
  return out;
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
    if (!(str(c?.h) || str(c?.p))) continue;
    const title = str(c?.h) || "Learn";
    const items = bulletsOf(c?.p);
    if (items?.length) {
      // Bullets on their own slides, the picture on a slide of its own after them.
      bulletGroups(items).forEach((b, i) => s.push({ kind: "learn", title: cont(title, i), bullets: b }));
      if (svgOf(c?.svg)) s.push({ kind: "learn", title, svg: svgOf(c?.svg) });
    } else if (/^1\. .+(\n\d+\. .+)+$/.test(str(c?.p)) && !svgOf(c?.svg)) s.push({ kind: "learn", title, bullets: str(c.p).split("\n").map((l) => l.replace(/^\d+\. /, "")), numbered: true });
    else s.push({ kind: "learn", title, body: str(c?.p) || undefined, svg: svgOf(c?.svg) });
  }
  // Tools come straight after the learn cards, before the worked examples.
  const toolHow = d.toolHow && typeof d.toolHow === "object" ? d.toolHow : {};
  const toolLevel = toolLevelOf(d);
  const toolQs = d.toolQs && typeof d.toolQs === "object" ? d.toolQs : {};
  const toolMissions = d.toolMissions && typeof d.toolMissions === "object" ? d.toolMissions : {};
  for (const id of strs(d.tools)) {
    const how = typeof toolHow[id] === "string" ? str(toolHow[id]) : "";
    const qs = Array.isArray(toolQs[id]) ? toolQs[id] : undefined;
    const missions = Array.isArray(toolMissions[id]) ? toolMissions[id].map(String) : undefined;
    s.push({ kind: "tool", title: "Try it: " + toolName(id), tool: id, body: how || "Open the interactive tool and explore it together.", ...(toolLevel ? { toolLevel } : {}), ...(qs ? { toolQs: qs } : {}), ...(missions?.length ? { toolMissions: missions } : {}) });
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
    // A long last part and a long answer do not fit on one slide together.
    if (parts[parts.length - 1].length > 1 && parts[parts.length - 1].join("").length + str(e.answer).length > 440) parts.push([]);
    parts.forEach((b, j) => {
      const last = j === parts.length - 1;
      s.push({ kind: "solution", title: cont(title + ": solution", j), bullets: b.length ? b : undefined, answer: last && str(e.answer) ? str(e.answer) : undefined, body: !b.length && !(last && str(e.answer)) ? "Work it through together." : undefined });
    });
  });
  const mcqs: Mcq[] = [];
  for (const q of arr(d.questions)) { const m = mcqOf(q); if (m) mcqs.push(m); }
  // A topic with multiple choice: every one (up to 20), then a score, as the very last slides (after the exit ticket).
  const tail: Slide[] = [];
  if (mcqs.length) {
    const shown = mcqs.slice(0, 20);
    shown.forEach((m, i) => tail.push({ kind: "question", title: "Question " + (i + 1) + " of " + shown.length, question: m.question, choices: m.choices, correct: m.correct, svg: m.svg, notes: "Answer: " + LETTERS[m.correct] }));
    tail.push({ kind: "score", title: "Score" });
  }
  const qs = mcqs.length ? [] : pickQuestions(arr(d.questions));
  qs.forEach((q, i) => {
    const marking = arr(q.steps).map((x) => (Array.isArray(x) ? str(x[0]) + (x[1] ? " [" + str(x[1]) + "]" : "") : str(x))).filter(Boolean);
    const title = "Your turn " + (i + 1) + (q.diff ? " · " + str(q.diff) : "");
    s.push({ kind: "question", title, question: str(q.q), sub: q.marks ? str(q.marks) + (Number(q.marks) === 1 ? " mark" : " marks") : undefined, svg: svgOf(q.svg), answer: str(q.answer) || undefined, notes: ["Answer: " + (str(q.answer) || "—"), marking.length ? "Marks: " + marking.join("; ") : ""].filter(Boolean).join("\n") });
    s.push({ kind: "answer", title: title + ": answer", answer: str(q.answer) || "Discuss the answer together.", answers: marking.length ? marking.slice(0, MAX) : undefined });
  });
  const remember = strs(d.remember);
  s.push(...listSlides("summary", "Remember", remember.length ? remember : strs(d.bigIdea).length ? strs(d.bigIdea) : ["What did we learn today?"]));
  s.push({ kind: "summary", title: "Exit ticket", bullets: ["One thing I learned today…", "One thing I am still unsure about…", ...(words.length ? ["Explain one key word in your own words."] : [])], notes: strs(tutor.notes).join("\n") || undefined });
  return [...s, ...tail];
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
export const isEmpty = (x: Slide) => !x.title || !(x.sub || x.body || x.question || x.answer || x.tool || x.svg || (x.bullets && x.bullets.length) || (x.answers && x.answers.length) || x.kind === "title" || x.kind === "score");

// Lesson pictures are inline SVG from the imported lessons. Parsed as XML, then anything that could run is removed:
// scripts, foreignObject, every on* attribute, and script-like links. With no DOM (tests, the server) nothing is drawn.
export const cleanSvg = (svg: unknown): string => {
  if (typeof DOMParser === "undefined" || typeof XMLSerializer === "undefined") return "";
  // text/html, not image/svg+xml: the page itself reads drawings this way, and a bare "<" (as in "P(Z < 1)") breaks the strict XML parser.
  const doc = new DOMParser().parseFromString(String(svg ?? ""), "text/html");
  const root = doc.querySelector("svg");
  if (!root) return "";
  for (const bad of Array.from(root.querySelectorAll("script, foreignObject, iframe, object, embed"))) bad.remove();
  // Animations that set a link target are removed; the rest of the drawing is kept as it is.
  for (const bad of Array.from(root.querySelectorAll("set, animate"))) {
    if ((bad.getAttribute("attributeName") ?? "").trim().toLowerCase().endsWith("href")) bad.remove();
  }
  for (const el of [root, ...Array.from(root.querySelectorAll("*"))]) {
    for (const a of Array.from(el.attributes)) {
      const name = a.name.toLowerCase();
      if (name.startsWith("on")) el.removeAttribute(a.name);
      else if ((name === "href" || name.endsWith(":href")) && /^\s*(javascript|vbscript|data):/i.test(a.value)) el.removeAttribute(a.name);
    }
  }
  return new XMLSerializer().serializeToString(root);
};
