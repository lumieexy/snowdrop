// Pure: groups the lesson courses by subject family and puts each family in level order. No imports, so node can run it (checks/courseorder.js).

export const FAMILIES = ["Science", "Maths", "English", "Chinese", "Geography", "Computing", "Other"] as const;

// The family of a course, from its subject (and group, when there is one), case-ignored. Anything not listed is "Other".
export function familyOf(subject: string, group = ""): string {
  const s = (subject + " " + group).toLowerCase();
  if (/biology|chemistry|physics|science/.test(s)) return "Science";
  if (s.includes("math")) return "Maths";
  if (s.includes("english")) return "English";
  if (s.includes("chinese")) return "Chinese";
  if (s.includes("geography")) return "Geography";
  if (s.includes("computing")) return "Computing";
  return "Other";
}

// P1 to P6, then Sec 1, "Sec 1 and 2", Sec 2 to 4, then JC1 and JC2. Anything else goes last.
export function levelRank(level: string): number {
  const l = level.trim();
  let m = l.match(/^P(\d)$/i);
  if (m) return 100 + Number(m[1]);
  if (/^Sec 1 and 2$/i.test(l)) return 215;
  m = l.match(/^Sec (\d)$/i);
  if (m) return 200 + 10 * Number(m[1]);
  m = l.match(/^JC(\d)$/i);
  if (m) return 300 + Number(m[1]);
  return 999;
}

type Course = { subject: string; level: string; group?: string };

// Families in FAMILIES order (empty ones left out); inside each, level order, then group, then subject.
export function groupCourses<T extends Course>(courses: T[]): { family: string; courses: T[] }[] {
  const out: { family: string; courses: T[] }[] = [];
  for (const family of FAMILIES) {
    const list = courses
      .filter((c) => familyOf(c.subject, c.group ?? "") === family)
      .sort((a, b) => levelRank(a.level) - levelRank(b.level) || (a.group ?? "").localeCompare(b.group ?? "") || a.subject.localeCompare(b.subject));
    if (list.length) out.push({ family, courses: list });
  }
  return out;
}
