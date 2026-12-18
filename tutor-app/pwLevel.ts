// How good a new password looks: 0 empty, 1 weak, 2 okay, 3 strong. Only guides the flower on the sign-up form; the server decides what is allowed.
// Why a password is weak, in words, or "" when it is not.
export function pwWhy(pw: string, min: number): string {
  if (pw.length < min) return `too short (${pw.length} of ${min} characters)`;
  if (new Set(pw).size < 5) return "it repeats the same few characters";
  const common = pw.match(/^(password|qwerty|letmein|iloveyou|welcome|abc123|12345)/i);
  return common ? `it starts with “${common[0]}”, which is easy to guess` : "";
}

export function pwLevel(pw: string, min: number): 0 | 1 | 2 | 3 {
  if (!pw) return 0;
  if (pwWhy(pw, min)) return 1;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
  return pw.length >= 14 || (pw.length >= min + 2 && kinds >= 3) ? 3 : 2;
}
