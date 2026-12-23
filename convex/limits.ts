// Size and shape checks for what the room saves. Pure, so checks/room-fixes.js can run them; the Convex functions call them.
export const DIFFS = ["easy", "medium", "hard", "real"];

// A tutor's bank question: text up to 2000 characters, marks 1 to 20, and a size cap. Returns the problem, or null.
export function questionProblem(diff: string, d: unknown): string | null {
  if (!DIFFS.includes(diff)) return "Unknown difficulty";
  const q = d as Record<string, unknown> | null;
  if (!q || typeof q !== "object") return "The question needs text, up to 2000 characters";
  if (typeof q.q !== "string" || !q.q.trim() || q.q.length > 2000) return "The question needs text, up to 2000 characters";
  for (const k of ["answer", "working"]) {
    const x = q[k];
    if (x !== undefined && (typeof x !== "string" || x.length > 2000)) return `${k} is too long or not text`;
  }
  if (typeof q.marks !== "number" || !Number.isFinite(q.marks) || q.marks < 1 || q.marks > 20) return "Marks must be 1 to 20";
  if (JSON.stringify(q).length > 60000) return "That question is too big to save";
  return null;
}

// A student's hand-in: no more answers than the set has questions, each up to 2000 characters.
export function answersProblem(answers: unknown, questionCount: number): string | null {
  if (!Array.isArray(answers) || answers.some((s) => typeof s !== "string")) return "Answers must be text";
  if (answers.length > questionCount) return "Too many answers for this set";
  if (answers.some((s) => (s as string).length > 2000)) return "An answer is longer than 2000 characters. Shorten it and try again.";
  return null;
}
