import { Component, Fragment, ReactNode, useEffect, useRef, useState } from "react";
import { groupCourses } from "./courseOrder";
import { Authenticated, Unauthenticated, useConvexAuth } from "./net";
import { useSignIn, useSignUp } from "./net";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import { api } from "../convex/_generated/api";
import { useQuery, useMutation, useAction, useConvex, useAway, keepCourse } from "./net";
import { forgetCourse, keptCourses } from "./offline";
import { useAuthActions } from "./net";
import { OwnerFeedback } from "./Feedback";
import OwnerVisits from "./OwnerVisits";
import { Fmt, SlideButtons } from "./Slides";
import { SharedSlides } from "./SharedSlides";
import { pwLevel, pwWhy } from "./pwLevel";
import { answerMatches } from "../convex/choices";
import { clearDraft, deletePlanText, deleteQuestionText, deleteSetText, draftKey, keptFor, readDraft, storeGet, storeRemove, storeSet, writeDraft } from "./roomState";
import { ConvexError } from "convex/values";
// The text a failed call shows: a server error uses ConvexError so its own text reaches the screen in production.
const errText = (e: unknown, fallback: string) => (e instanceof ConvexError && typeof e.data === "string" ? e.data : fallback);
import { cleanSvg, planSlides, toolLevelOf, topicSlides, PlanLike, ToolLevel, ToolQ } from "./slideDeck";

// The winter scene on the sign-in forms. A snowdrop grows out of the snow as a new password gets stronger (level 0 to 3),
// a gust bends it over when signing in fails, and the moon lights up with a tick once it works. The words on the form say the same.
const FLAKES = [[84, 5], [100, 8], [122, 6], [142, 9], [204, 7], [222, 5], [244, 8], [284, 6]]; // x position, seconds to fall
function Brand({ level = 2, mood }: { level?: number; mood?: "sad" | "done" }) {
  const petal = "M0 0C-8 7 -9 21 0 30C9 21 8 7 0 0Z";
  return (
    <svg className={`auth-brand sd sd-${level}${mood ? " sd-" + mood : ""}`} viewBox="84 0 212 124" aria-hidden="true">
      <defs>
        <linearGradient id="sd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B2136" /><stop offset="1" stopColor="#3A4468" /></linearGradient>
        <radialGradient id="sd-glow"><stop offset="0" stopColor="#CFEBFA" stopOpacity=".65" /><stop offset="1" stopColor="#A9DDF3" stopOpacity="0" /></radialGradient>
        <linearGradient id="sd-petal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#D5E4F3" /></linearGradient>
      </defs>
      <rect width="320" height="124" fill="url(#sd-sky)" />
      <circle className="sd-halo" cx="262" cy="36" r="42" fill="url(#sd-glow)" />
      <circle className="sd-moon" cx="262" cy="36" r="17" fill="#F3EFE6" />
      <path d="M0 92Q60 70 130 88T320 80V124H0Z" fill="#8FA3C8" opacity=".45" />
      <g fill="#fff">{FLAKES.map(([x, t], i) => <circle key={x} className="sd-flake" cx={x} cy="-4" r={1.3 + (i % 3) * .6} style={{ animationDuration: t + "s", animationDelay: -i * 1.3 + "s" }} />)}</g>
      <circle className="sd-bloomglow" cx="182" cy="60" r="44" fill="url(#sd-glow)" />
      <g className="sd-plant">
        <path className="sd-leaf" d="M157 108C150 92 140 78 130 70C133 86 143 102 155 109Z" fill="#6FBF9B" />
        <path className="sd-leaf" d="M161 108C164 92 170 82 180 76C180 90 173 102 163 109Z" fill="#58A685" />
        <path className="sd-stem" d="M159 110C156 80 156 42 166 31C173 23 182 27 182 36" pathLength={1} fill="none" stroke="#7FD0AB" strokeWidth="3.4" strokeLinecap="round" />
        <g transform="translate(182 36)">
          <g className="sd-bell"><g className="sd-swing">
            <path className="sd-p sd-pl" d={petal} fill="url(#sd-petal)" />
            <path className="sd-p sd-pr" d={petal} fill="url(#sd-petal)" />
            <path className="sd-cup" d="M-5 5C-6 14 -6 18 -4 22L0 19.5L4 22C6 18 6 14 5 5Z" fill="#fff" />
            <path className="sd-cup" d="M-3.4 18L0 15.4L3.4 18" fill="none" stroke="#58A685" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path className="sd-p sd-pc" d={petal} fill="url(#sd-petal)" />
            <ellipse cy="1" rx="4.2" ry="4.8" fill="#7FD0AB" />
          </g></g>
        </g>
      </g>
      <path d="M0 108Q70 92 160 106T320 102V124H0Z" fill="#E9F0F9" />
      <path d="M140 108Q159 97 180 108Z" fill="#fff" />
      <circle className="sd-ring" cx="182" cy="56" r="30" fill="none" stroke="#FFF6D6" strokeWidth="2.5" />
      <g className="sd-spark" fill="#FFF6D6">{[[222, 34], [140, 46], [222, 80], [166, 14], [130, 76], [204, 12]].map(([x, y], i) => <path key={x} style={{ animationDelay: i * .12 + "s" }} d={`M${x} ${y - 9}Q${x} ${y} ${x + 9} ${y}Q${x} ${y} ${x} ${y + 9}Q${x} ${y} ${x - 9} ${y}Q${x} ${y} ${x} ${y - 9}Z`} />)}</g>
      {mood === "sad" ? <g className="sd-wind" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path pathLength={1} d="M60 42H136Q154 42 154 30T138 24" /><path pathLength={1} d="M70 60H210" /><path pathLength={1} d="M64 78H120Q136 78 136 88T124 94" /></g> : null}
      {mood === "done" ? <path className="sd-tick" d="M253.5 36.5L259.5 42.5L271 30.5" pathLength={1} fill="none" stroke="#3E9C78" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
}

// True from pressing Sign in until it fails, so the page only stops to bloom for someone who has just signed in.
let justSignedIn = false;

function SignIn() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sad, setSad] = useState(0); // counts failures, so the flower droops again each time
  const [accountName, setAccountName] = useState("");
  const level = pwLevel(password, DEFAULT_MIN_PASSWORD_LENGTH);
  const { signIn, pending: inPending } = useSignIn();
  const { signUp, pending: upPending } = useSignUp();
  const pending = inPending || upPending;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        justSignedIn = true;
        const result = mode === "in" ? await signIn({ username, password }) : await signUp({ username, password, accountName: accountName.trim() });
        if (result.status !== "complete") {
          justSignedIn = false;
          setSad((n) => n + 1);
          setError(result.error === "NAME_TAKEN" ? "That username is taken. Try another one."
            : result.error === "NAME_FORMAT" ? "Usernames use 3 to 20 letters, numbers or _."
            : "Could not " + (mode === "in" ? "sign in" : "create the account") + ". Check your details and try again.");
        }
      }}
    >
      <Brand key={sad} level={mode === "up" ? level : 2} mood={sad ? "sad" : undefined} />
      <h1>{mode === "in" ? "Tutor sign in" : "Create a tutor account"}</h1>
      <p className="auth-sub">{mode === "in" ? "Welcome back. Your lessons and students are waiting." : "Make a free tutor room in a minute."}</p>
      <p className="auth-links"><a href="#student">I'm a student</a> · <a href="/">Back to the toolkit</a></p>
      {mode === "up" ? (
        <label>
          Username
          <input value={accountName} onChange={(e) => setAccountName(e.target.value)} pattern="\s*[A-Za-z0-9_]{3,20}\s*" title="3 to 20 letters, numbers or _" autoComplete="nickname" aria-describedby="name-rules" required disabled={pending} />
          <small id="name-rules" style={{ fontWeight: 400, fontSize: 13 }}>Your account name. 3 to 20 letters, numbers or _. You still sign in with your email.</small>
        </label>
      ) : null}
      <label>
        Email
        <input type="email" value={username} onChange={(e) => setUsername(e.target.value)} required disabled={pending} />
      </label>
      <label>
        Password
        <input type="password" minLength={DEFAULT_MIN_PASSWORD_LENGTH} value={password} onChange={(e) => { setPassword(e.target.value); setSad(0); }} onInvalid={() => { if (password) setSad((n) => n + 1); }} aria-describedby={mode === "up" ? "pw-rules" : undefined} required disabled={pending} />
      </label>
      {mode === "up" ? <p className={`pw-say pw-${level}`} role="status">{["", "Weak: " + pwWhy(password, DEFAULT_MIN_PASSWORD_LENGTH), "Okay: make it longer and it will bloom", "✓ Strong password"][level]}</p> : null}
      {mode === "up" ? (
        <p className="pw-rules" id="pw-rules">
          <b>Weak:</b> under {DEFAULT_MIN_PASSWORD_LENGTH} characters, the same few characters repeated, or a common start like “password” or “12345”.<br />
          <b>Strong:</b> 14 or more characters, or {DEFAULT_MIN_PASSWORD_LENGTH + 2} or more that mix at least three of: small letters, capitals, numbers and symbols.
        </p>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
      <button type="submit" disabled={pending}>{mode === "in" ? "Sign in" : "Create account"}</button>
      <p>
        <button type="button" onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(null); setSad(0); }}>
          {mode === "in" ? "New tutor? Create an account" : "Already have an account? Sign in"}
        </button>
      </p>
      {mode === "in" ? <p className="auth-sub">Forgot your password? Ask the person who runs Snowdrop for a new one.</p> : null}
      <p className="auth-sub">By using the tutor room you agree to the <a href="/terms.html">terms</a> and <a href="/privacy.html">privacy policy</a>.</p>
    </form>
  );
}

function Room() {
  const me = useQuery(api.users.me);
  if (me === undefined) return <p>Loading…</p>;
  if (me === null) return <p>Your account is not set up yet.</p>;
  return <GoHome />;
}

// Signed in on the sign-in page: carry on to the toolkit page, where the room tabs are.
function GoHome() {
  const bloom = justSignedIn;
  useEffect(() => {
    const t = setTimeout(() => window.location.replace("/"), bloom ? 1100 : 0);
    return () => clearTimeout(t);
  }, []);
  return <div className="auth-done">{bloom ? <Brand level={3} mood="done" /> : null}<p>Signed in. Opening the toolkit…</p></div>;
}

// The room tabs for each role, shown on the toolkit page next to the Toolbox tab.
function roleTabs(role: "owner" | "tutor" | "student"): { label: string; node: ReactNode }[] {
  return role === "owner"
    ? [
        { label: "Pre-made lesson plans", node: <OwnerCourses /> },
        { label: "Lesson sharing", node: <OwnerLessons /> },
        { label: "Lesson plans", node: <OwnerPlans /> },
        { label: "Accounts", node: <OwnerAccounts /> },
        { label: "Visits", node: <OwnerVisits /> },
        { label: "Students", node: <StudentsPanel /> },
        { label: "Homework & worksheets", node: <SetsPanel /> },
        { label: "Question bank", node: <QuestionBank /> },
        { label: "Feedback", node: <OwnerFeedback /> },
      ]
    : [
        { label: "Lesson settings", node: <><TutorSettings /><ChangePassword /><SharedLessons /><SharedPlans /></> },
        { label: "Question bank", node: <QuestionBank /> },
        { label: "Students", node: <StudentsPanel /> },
        { label: "Homework & worksheets", node: <SetsPanel /> },
        { label: "Lesson plans", node: <PlansPanel /> },
      ];
}

// On the toolkit page: nothing when signed out; a tab bar when a tutor, the owner or a student is signed in.
export function HomeRoom() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [token, setToken] = useState<string | null>(() => storeGet(STUDENT_KEY));
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const student = useQuery(api.students.studentMe, token ? { token } : "skip");
  const { signOut } = useAuthActions();
  const studentSignOut = useMutation(api.students.studentSignOut);
  let tabs: { label: string; node: ReactNode }[] | null = null;
  let who = "";
  let leave = async () => {};
  if (!isLoading && isAuthenticated && me) {
    tabs = roleTabs(me.role);
    who = me.name ?? (me.role === "owner" ? "the owner" : "a tutor");
    leave = async () => { await signOut(); };
  } else if (token && student) {
    tabs = [{ label: "Homework", node: <StudentSets token={token} /> }];
    who = student.displayName;
    // Clear this device first, so sign-out works with no internet.
    leave = async () => { storeRemove(STUDENT_KEY); setToken(null); await studentSignOut({ token }).catch(() => undefined); };
  }
  const signedIn = tabs !== null;
  // Whoever signed in last wins: a tutor who signs in clears any student session kept on this device.
  useEffect(() => { if (isAuthenticated && me && token) { storeRemove(STUDENT_KEY); setToken(null); } }, [isAuthenticated, me, token]);
  const convex = useConvex();
  const staff = !isLoading && isAuthenticated && !!me;
  useEffect(() => {
    const T = (window as unknown as { TT?: Record<string, unknown> }).TT;
    if (!T) return;
    // Staff get the tutor side of tools such as Quiz battle (host with a code, write questions).
    (window as unknown as { TT_TUTOR?: boolean }).TT_TUTOR = staff;
    if (staff) {
      T.cardSource = {
        sources: () => convex.query(api.flashcards.sources, {}),
        topics: (courseKey: string) => convex.query(api.flashcards.courseTopicList, { courseKey }),
        deck: (args: Parameters<typeof convex.query<typeof api.flashcards.deck>>[1]) => convex.query(api.flashcards.deck, args),
      };
    } else delete T.cardSource;
    window.dispatchEvent(new Event("tt-cardsource"));
  }, [staff, convex]);
  useEffect(() => {
    const b = document.querySelector<HTMLElement>(".signin-btn");
    if (b) b.style.display = signedIn ? "none" : "";
  }, [signedIn]);
  if (!tabs) return null;
  return <HomeTabs tabs={tabs} who={who} onSignOut={leave} />;
}

function HomeTabs({ tabs, who, onSignOut }: { tabs: { label: string; node: ReactNode }[]; who: string; onSignOut: () => Promise<void> }) {
  const [i, setI] = useState(0);
  const away = useAway();
  const all = [{ label: "Toolbox", node: null as ReactNode }, ...tabs];
  // Tab 0 is the toolbox already on the page; the other tabs take its place.
  useEffect(() => {
    const t = document.getElementById("tools");
    if (t) t.hidden = i !== 0;
    return () => { if (t) t.hidden = false; };
  }, [i]);
  return (
    <div className="home-room">
      <nav className="room-tabs" role="tablist" aria-label="Your room">
        {all.map((t, n) => (
          <button key={t.label} type="button" role="tab" aria-selected={n === i} className={n === i ? "on" : ""} onClick={() => setI(n)}>{t.label}</button>
        ))}
        <span className="room-who">Signed in as {who}</span>
        <button type="button" className="room-out" onClick={() => void onSignOut()}>Sign out</button>
      </nav>
      {away ? <p role="status">No internet. Only courses kept on this device will open, and nothing you change is saved.</p> : null}
      <ErrorBox key={all[i]?.label ?? "toolbox"}>{(all[i] ?? all[0]).node}</ErrorBox>
    </div>
  );
}

// Tutor: the name the owner sees in the sharing list.
function TutorSettings() {
  const setName = useMutation(api.lessons.setDisplayName);
  const [name, setNameText] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        try { await setName({ name }); setSaved(true); } catch (err) { setError(errText(err, "Could not save the username.")); }
      }}
    >
      <label>
        Your username (3 to 20 letters, numbers or _)
        <input value={name} onChange={(e) => { setNameText(e.target.value); setSaved(false); }} required />
      </label>
      <button type="submit">Save username</button>
      {saved ? <span> Saved.</span> : null}
      {error ? <p role="alert">{error}</p> : null}
    </form>
  );
}

// Tutor or owner: their own password. The other devices they use are signed out.
function ChangePassword() {
  const change = useAction(api.auth.changeMyPassword);
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [say, setSay] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <details>
      <summary style={TAP}>Change my password</summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          if (password !== again) { setSay({ ok: false, text: "The two new passwords are not the same." }); return; }
          setBusy(true); setSay(null);
          try {
            await change({ current, password });
            setCurrent(""); setPassword(""); setAgain("");
            setSay({ ok: true, text: "Password changed. Your other devices are signed out." });
          } catch (err) { setSay({ ok: false, text: errText(err, "Could not change the password.") }); } finally { setBusy(false); }
        }}
      >
        <label>Current password <input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required /></label>
        <label>New password (at least {DEFAULT_MIN_PASSWORD_LENGTH} characters) <input type="password" autoComplete="new-password" minLength={DEFAULT_MIN_PASSWORD_LENGTH} maxLength={100} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <label>New password again <input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} required /></label>
        <button type="submit" disabled={busy}>Change password</button>
        {say ? <p role={say.ok ? "status" : "alert"}>{say.text}</p> : null}
      </form>
    </details>
  );
}

// One lesson topic: the hook, learn cards, worked examples and tutor notes.
type Topic = { id: string; title: string; part?: string; sub?: string; courseKey?: string; data?: any }; // data is read when a topic is opened
// Tool names for slides, from the toolkit already loaded on the page (window.TT).
const toolName = (id: string) => (window as unknown as { TT?: { tools?: Record<string, { name?: string }> } }).TT?.tools?.[id]?.name ?? id;
// Slides and PowerPoint buttons for one lesson plan.
const PlanSlides = ({ p, planId }: { p: PlanLike; planId: string }) => <SlideButtons name={p.title} make={() => planSlides(p)} source={{ kind: "plan", planId }} />;
// Lesson and question text: site markup through Fmt, with "\n" kept as line breaks. Typed answers never go through this.
const PRE = { whiteSpace: "pre-line" } as const;
const Txt = ({ s }: { s?: unknown }) => <span style={PRE}><Fmt s={s === undefined || s === null ? "" : String(s)} /></span>;

function Pic({ svg, cap }: { svg?: unknown; cap?: unknown }) {
  if (typeof svg !== "string" || !svg.trim().startsWith("<svg")) return null;
  return (
    <figure className="lesson-pic">
      <div dangerouslySetInnerHTML={{ __html: cleanSvg(svg) }} />
      {cap ? <figcaption><Txt s={cap} /></figcaption> : null}
    </figure>
  );
}

// A toolbox tool inside a lesson. The toolkit page has already loaded every tool (window.TT).
function LessonTool({ id, level, qs, missions }: { id: string; level?: ToolLevel; qs?: ToolQ[]; missions?: string[] }) {
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  // Read through a ref, so a reconnect (new array, same questions) does not remount the open tool.
  const qsRef = useRef(qs);
  qsRef.current = qs;
  const missionsRef = useRef(missions);
  missionsRef.current = missions;
  const TT = (window as unknown as { TT?: {
    tools?: Record<string, { name: string; mount: (el: HTMLElement) => void }>;
    store?: { set: (k: string, v: unknown) => void; get?: (k: string, d: unknown) => unknown };
    lessonQs?: (box: HTMLElement, tool: string, qs?: ToolQ[]) => HTMLElement;
    float?: (n: Element, title: string, onBack: (n: Element | null) => void) => unknown;
    popout?: (n: Element, title: string, onBack: (n: Element | null) => void) => Promise<unknown>;
    canPop?: boolean;
  } }).TT;
  const tool = TT?.tools?.[id];
  // Send the running tool to the mini player or a pop-out window; "Back to page" puts it back here if the lesson is still open.
  const away = async (how: "mini" | "pop") => {
    const box = host.current?.firstElementChild;
    if (!box || !tool || !TT) return;
    const onBack = (n: Element | null) => { if (n && host.current?.isConnected) host.current.replaceChildren(n); };
    try { if (how === "pop") await TT.popout?.(box, tool.name, onBack); else TT.float?.(box, tool.name, onBack); } catch { /* the browser refused the window */ }
  };
  useEffect(() => {
    if (host.current) host.current.replaceChildren();
    if (open && tool && host.current) {
      // The tool's Level select reads the shared "lvl" store when it mounts, so set it first when the topic asks for one.
      const before = TT?.store?.get?.("lvl", 2);
      if (level) TT?.store?.set("lvl", level);
      const box = document.createElement("div"); host.current.append(box);
      // The tool's own element sits below its question card. Notes and Hide numbers attach to that element, not the card.
      const mountEl = TT?.lessonQs?.(box, id, qsRef.current) ?? box; tool.mount(mountEl);
      if (level) TT?.store?.set("lvl", before ?? 2); // the lesson's level is for its own tool only
      const G = window as unknown as { TT?: { motion?: (el: HTMLElement) => void; ink?: (el: HTMLElement) => void; numbers?: (el: HTMLElement) => void; expertMode?: (el: HTMLElement, id: string, titles?: string[]) => void } };
      G.TT?.expertMode?.(mountEl, id, missionsRef.current); G.TT?.motion?.(box); G.TT?.ink?.(mountEl); G.TT?.numbers?.(mountEl);
    }
  }, [open, tool, level]);
  if (!tool) return <p><a href={"/#t/" + id}>Open the {id} tool</a></p>;
  return (
    <div className="lesson-tool">
      <button type="button" onClick={() => setOpen(!open)}>{open ? "Close" : "Try"} {tool.name}</button>
      {open ? <>{" "}<button type="button" onClick={() => void away("mini")}>Mini player</button>{TT?.canPop ? <>{" "}<button type="button" onClick={() => void away("pop")}>Pop out</button></> : null}</> : null}
      {open ? <div ref={host} className="tt-host" /> : null}
    </div>
  );
}

// Summaries of the student's "Show answer" and the teacher notes: at least 44 px tall to tap.
const TAP = { minHeight: 44, display: "flex", alignItems: "center", cursor: "pointer" } as const;

// A topic's details: its content is read only when it is opened.
function TopicView({ t, course = "" }: { t: Topic; course?: string }) {
  const [opened, setOpened] = useState(false);
  const full = useQuery(api.lessons.topicInfo, opened && t.courseKey ? { courseKey: t.courseKey, topicId: t.id } : "skip");
  return (
    <details onToggle={(e) => setOpened((e.currentTarget as HTMLDetailsElement).open)}>
      <summary>{t.title}</summary>
      {opened && full === undefined ? <p>Loading…</p> : null}
      {full ? <TopicBody t={{ ...t, data: full.data }} course={course} /> : null}
    </details>
  );
}
function TopicBody({ t, course = "" }: { t: Topic; course?: string }) {
  const d = t.data ?? {};
  const list = (xs: unknown) => (Array.isArray(xs) ? xs : []);
  // Questions with a usable question text only, so an odd entry does not show an empty number.
  const questions = list(d.questions).filter((x: any) => x && String(x.q ?? "").trim() !== "");
  // Teacher fields may be a list, a single string or missing; a plan row is [minutes, text] or plain text.
  const asList = (x: unknown): unknown[] => (Array.isArray(x) ? x : x === undefined || x === null || x === "" ? [] : [x]);
  const planText = (row: unknown) => (Array.isArray(row) ? (row[0] !== undefined && row[0] !== "" ? `${String(row[0])} min: ${String(row[1] ?? "")}` : String(row[1] ?? "")) : String(row ?? ""));
  const tutor: any = d.tutor ?? {};
  const teacher = {
    goals: asList(tutor.goals).map(String),
    plan: asList(tutor.plan).map(planText).filter((s) => s.trim() !== ""),
    notes: asList(tutor.notes).map(String),
    mistakes: asList(tutor.mistakes).map(String),
  };
  return (
    <>
      <p><SlideButtons name={t.title} make={() => topicSlides(t, course, toolName)} source={t.courseKey ? { kind: "topic", courseKey: t.courseKey, topicId: t.id } : undefined} /></p>
      {d.hook ? <p><em><Txt s={d.hook} /></em></p> : null}
      {list(d.bigIdea).length ? <><h4>Big ideas</h4><ul>{list(d.bigIdea).map((x, i) => <li key={i}><Txt s={x} /></li>)}</ul></> : null}
      {list(d.learn).map((c: any, i: number) => (
        <div key={i}><b><Txt s={c?.h} /></b><p><Txt s={c?.p} /></p><Pic svg={c?.svg} cap={c?.cap} /></div>
      ))}
      {list(d.examples).length ? <><h4>Worked examples</h4>{list(d.examples).map((e: any, i: number) => (
        <div key={i}><p><Txt s={e?.q} /></p><Pic svg={e?.svg} /><ol>{list(e?.steps).map((st, j) => <li key={j}><Txt s={st} /></li>)}</ol><p><b>Answer:</b> <Txt s={e?.answer} /></p></div>
      ))}</> : null}
      {list(d.tools).length ? <><h4>Try it</h4>{list(d.tools).map((id) => <LessonTool key={String(id)} id={String(id)} level={toolLevelOf(d)} qs={d.toolQs?.[String(id)]} missions={d.toolMissions?.[String(id)]} />)}</> : null}
      {list(d.words).length ? <><h4>Key words</h4><ul>{list(d.words).map((w: any, i) => <li key={i}><b><Txt s={Array.isArray(w) ? w[0] : w} /></b>{Array.isArray(w) && w.length > 1 ? <>: <Txt s={w[1]} /></> : null}</li>)}</ul></> : null}
      {list(d.remember).length ? <><h4>Remember</h4><ul>{list(d.remember).map((x, i) => <li key={i}><Txt s={x} /></li>)}</ul></> : null}
      {questions.length ? <><h4>Questions</h4><ol>{questions.map((x: any, i: number) => (
        <li key={i}><Txt s={x?.q} /><Pic svg={x?.svg} /><details><summary style={TAP}>Show answer</summary><div><Txt s={x?.answer} /></div></details></li>
      ))}</ol></> : null}
      {teacher.goals.length || teacher.plan.length || teacher.notes.length || teacher.mistakes.length ? (
        <details><summary style={TAP}>Teacher notes</summary>
          {teacher.goals.length ? <><h4>Goals</h4><ul>{teacher.goals.map((x, i) => <li key={i}><Txt s={x} /></li>)}</ul></> : null}
          {teacher.plan.length ? <><h4>Plan</h4><ul>{teacher.plan.map((x, i) => <li key={i}><Txt s={x} /></li>)}</ul></> : null}
          {teacher.notes.length ? <><h4>Notes</h4><ul>{teacher.notes.map((x, i) => <li key={i}><Txt s={x} /></li>)}</ul></> : null}
          {teacher.mistakes.length ? <><h4>Common mistakes</h4><ul>{teacher.mistakes.map((x, i) => <li key={i}><Txt s={x} /></li>)}</ul></> : null}
        </details>
      ) : null}
    </>
  );
}

// A course kept on this device, for a home with no internet.
function KeepCourse({ courseKey }: { courseKey: string }) {
  const [at, setAt] = useState<number | undefined>(() => keptCourses()[courseKey]);
  const [say, setSay] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (job: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try { await job(); setSay(done); } catch (e) { setSay(e instanceof ConvexError ? String(e.data) : e instanceof Error && !/^Server|fetch/i.test(e.message) ? e.message : "It did not finish. Check the internet and try again."); }
    setAt(keptCourses()[courseKey]); setBusy(false);
  };
  return (
    <p>
      <button type="button" disabled={busy} onClick={() => void run(() => keepCourse(courseKey, setSay), "Done. You can teach this course with no internet.")}>{at ? "Update the copy on this device" : "Keep on this device for no internet"}</button>
      {at ? <>{" "}<button type="button" disabled={busy} onClick={() => void run(() => forgetCourse(courseKey), "Removed from this device.")}>Remove it</button> <small>Kept on {dayText(at)}. Signing out removes it.</small></> : null}
      {say ? <span role="status"> {say}</span> : null}
    </p>
  );
}

// Tutor: the courses the owner has shared with this tutor. A course's topics are read when it is opened.
function CourseTopics({ courseKey, course, count }: { courseKey: string; course: string; count: number }) {
  const [open, setOpen] = useState(false);
  const topics = useQuery(api.lessons.courseTitles, open ? { courseKey } : "skip");
  return (
    <details onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary>{count} topics</summary>
      {open && topics === undefined ? <p>Loading topics…</p> : null}
      {topics ? <><KeepCourse courseKey={courseKey} /><TopicList topics={topics} course={course} /></> : null}
    </details>
  );
}
function SharedLessons() {
  const courses = useQuery(api.lessons.listMyCourses);
  if (courses === undefined) return <p>Loading lessons…</p>;
  if (courses.length === 0) return <p>No lessons have been shared with you yet.</p>;
  return (
    <section>
      <h2>Lessons shared with you</h2>
      {groupCourses(courses).map(({ family, courses: list }) => (
        <div key={family}>
          <h3>{family}</h3>
          {list.map((c) => (
            <div key={c.key}>
              <h4>{c.subject} · {c.level}</h4>
              <CourseTopics courseKey={c.key} course={c.subject + " · " + c.level} count={c.topicCount} />
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}

// Owner: read the pre-made lessons, one course at a time.
function OwnerCourses() {
  const courses = useQuery(api.lessons.listCoursesForOwner);
  const [key, setKey] = useState("");
  const topics = useQuery(api.lessons.courseTopics, key ? { courseKey: key } : "skip");
  if (courses === undefined) return <p>Loading…</p>;
  const c = courses.find((x) => x.key === key);
  return (
    <section>
      <h2>Pre-made lesson plans</h2>
      <label>
        Course
        <select value={key} onChange={(e) => setKey(e.target.value)}>
          <option value="">Choose a course</option>
          {groupCourses(courses).map(({ family, courses: list }) => (
            <optgroup key={family} label={family}>
              {list.map((x) => <option key={x.key} value={x.key}>{x.group.replace(/^Lumi’s class [\d/]+: /, "")} · {x.level} ({x.topicCount} topics)</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      {key && topics === undefined ? <p>Loading lessons…</p> : null}
      {key ? <KeepCourse key={key} courseKey={key} /> : null}
      {topics ? <TopicList topics={topics} course={c ? c.subject + " · " + c.level : ""} /> : null}
    </section>
  );
}


// Topics in their order, with an h3 whenever data.part changes from the topic before. Topics with no part show none.
function TopicList({ topics, course }: { topics: Topic[]; course: string }) {
  // data.part (a subject) gets an h3 and data.sub (a year, such as "Sec 1") an h4 under it, each when it changes.
  let prev = "", prevSub = "";
  return <>{topics.map((t) => {
    const part = t.part ?? "";
    const sub = t.sub ?? "";
    const newPart = !!part && part !== prev;
    const head = newPart ? <h3>{part}</h3> : null;
    const subHead = sub && (newPart || sub !== prevSub) ? <h4>{sub}</h4> : null;
    prev = part; prevSub = sub;
    return <Fragment key={t.id}>{head}{subHead}<TopicView t={t} course={course} /></Fragment>;
  })}</>;
}

// Tutor: their own question bank. Questions are typed in by hand and only this tutor sees them.
function QuestionBank() {
  const questions = useQuery(api.lessons.listMyQuestions);
  const addQuestion = useMutation(api.lessons.addQuestion);
  const deleteQuestion = useMutation(api.lessons.deleteQuestion);
  const [diff, setDiff] = useState("easy");
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [marks, setMarks] = useState(1);
  const [working, setWorking] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <section>
      <h2>My question bank</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          setError(null);
          try {
            await addQuestion({ diff, data: { q, answer, marks, working } });
            setQ("");
            setAnswer("");
            setWorking("");
          } catch (err) {
            setError(errText(err, "Could not save the question."));
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Difficulty
          <select value={diff} onChange={(e) => setDiff(e.target.value)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="real">Real-world</option>
          </select>
        </label>
        <label>
          Question
          <textarea value={q} onChange={(e) => setQ(e.target.value)} required rows={3} maxLength={2000} />
        </label>
        <label>
          Answer
          <input value={answer} onChange={(e) => setAnswer(e.target.value)} required maxLength={2000} />
        </label>
        <label>
          Working (optional)
          <textarea value={working} onChange={(e) => setWorking(e.target.value)} rows={2} maxLength={2000} />
        </label>
        <label>
          Marks
          <input type="number" min={1} max={20} value={marks} onChange={(e) => setMarks(Number(e.target.value))} required />
        </label>
        <button type="submit" disabled={busy}>Save question</button>
        {error ? <p role="alert">{error}</p> : null}
      </form>
      {questions === undefined ? <p>Loading…</p> : null}
      {questions && questions.length === 0 ? <p>No questions yet.</p> : null}
      <ul>
        {(questions ?? []).map((item) => (
          <li key={item._id}>
            <b>{String(item.diff)}</b> · <Txt s={(item.data as { q?: string }).q} />{" "}
            <em>Answer: <Txt s={(item.data as { answer?: string }).answer} /></em>{" "}
            <button type="button" onClick={() => { if (window.confirm(deleteQuestionText())) void deleteQuestion({ id: item._id }); }}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Owner: choose which tutors can see each course.
function OwnerLessons() {
  const tutors = useQuery(api.lessons.listTutors);
  const courses = useQuery(api.lessons.listCoursesForOwner);
  const setAccess = useMutation(api.lessons.setCourseAccess);
  if (tutors === undefined || courses === undefined) return <p>Loading…</p>;
  return (
    <section>
      <h2>Lesson sharing</h2>
      {courses.length === 0 ? <p>No courses have been imported yet.</p> : null}
      {courses.map((c) => (
        <div key={c.key}>
          <h3>{c.subject} · {c.level} <small>({c.topicCount} topics)</small></h3>
          {tutors.length === 0 ? <p>No tutors have signed up yet.</p> : null}
          {tutors.map((t) => (
            <label key={t.id} style={{ display: "block" }}>
              <input
                type="checkbox"
                checked={c.tutorIds.includes(t.id)}
                onChange={(e) => void setAccess({ courseKey: c.key, tutorId: t.id, granted: e.target.checked })}
              />{" "}
              {t.displayName ?? "Tutor without a name yet"}
            </label>
          ))}
        </div>
      ))}
    </section>
  );
}

// The owner's view of every tutor's lesson plans, with a tick box per tutor to allow them to see it.
function OwnerPlans() {
  const plans = useQuery(api.plans.listAllPlans);
  const tutors = useQuery(api.lessons.listTutors);
  const setAccess = useMutation(api.plans.setPlanAccess);
  if (plans === undefined || tutors === undefined) return <p>Loading…</p>;
  return (
    <section>
      <h2>Lesson plans (all tutors)</h2>
      {plans.length === 0 ? <p>No lesson plans have been written yet.</p> : null}
      {plans.map((p) => (
        <div key={p.id}>
          <h3>{p.title} <small>by {p.authorName ?? "a tutor"} · {p.subject} · {p.level} · {p.minutes} min</small></h3>
          {tutors.filter((t) => t.id !== undefined).map((t) => (
            <label key={t.id} style={{ display: "block" }}>
              <input
                type="checkbox"
                checked={p.tutorIds.includes(t.id)}
                onChange={(e) => void setAccess({ planId: p.id, tutorId: t.id, granted: e.target.checked })}
              />{" "}
              Can see it: {t.displayName ?? "Tutor without a name yet"}
            </label>
          ))}
        </div>
      ))}
    </section>
  );
}

// Tutor: lesson plans the owner has shared with them. Read only.
function SharedPlans() {
  const plans = useQuery(api.plans.listSharedPlans);
  if (plans === undefined) return <p>Loading…</p>;
  if (plans.length === 0) return null;
  return (
    <section>
      <h2>Lesson plans shared with you</h2>
      {plans.map((p) => (
        <details key={p.id}>
          <summary><b>{p.title}</b> <small>{p.subject} · {p.level} · {p.minutes} min</small></summary>
          <p>{p.objectives.length ? "Objectives: " + p.objectives.join("; ") : null}</p>
          <ol>{p.steps.map((st, i) => <li key={i}>{st.minutes} min · {st.activity}{st.materials ? " (" + st.materials + ")" : ""}</li>)}</ol>
          {p.exitCheck ? <p>Exit check: {p.exitCheck}</p> : null}
          {p.notes ? <p>Notes: {p.notes}</p> : null}
          <p><PlanSlides p={p} planId={p.id} /></p>
        </details>
      ))}
    </section>
  );
}

// Shows the problem on screen instead of a blank page.
class ErrorBox extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { message: error.message };
  }
  render() {
    if (this.state.message) {
      return (
        <main>
          <h1>Something went wrong</h1>
          <p role="alert">{this.state.message}</p>
          <p>If this says a function was not found, the Convex dev window needs to be running (npx.cmd convex dev).</p>
          <button type="button" onClick={() => this.setState({ message: null })}>Try again</button>
        </main>
      );
    }
    return this.props.children;
  }
}

// Tutor: their students. A tutor sets each student's username and password here.
function StudentsPanel() {
  const students = useQuery(api.students.listMyStudents);
  const createStudent = useAction(api.studentAuth.createStudent);
  const resetPassword = useAction(api.studentAuth.resetStudentPassword);
  const removeStudent = useMutation(api.students.deleteStudent);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [newPass, setNewPass] = useState<Record<string, string>>({});
  const [weakOpen, setWeakOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <section>
      <h2>My students</h2>
      <p>Students sign in at the student page with the username and password you set. Usernames use 3–20 lowercase letters, numbers or _.</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          const form = e.currentTarget;
          setError(null);
          try {
            await createStudent({ username, displayName, password });
            form.reset(); // ask for permission again for the next student
            setUsername(""); setDisplayName(""); setPassword("");
          } catch (err) {
            setError(errText(err, "Could not add the student."));
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>Username <input value={username} onChange={(e) => setUsername(e.target.value)} required /></label>
        <label>Name shown to the student <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} /></label>
        <label>Password for the student <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} maxLength={100} /></label>
        <label><input type="checkbox" required /> The student has agreed to this account, or a parent or guardian has if the student is under 13. They have seen the <a href="/privacy.html" target="_blank">privacy policy</a>.</label>
        <button type="submit" disabled={busy}>Add student</button>
        {error ? <p role="alert">{error}</p> : null}
      </form>
      {students === undefined ? <p>Loading…</p> : null}
      {students && students.length === 0 ? <p>No students yet.</p> : null}
      <ul>
        {(students ?? []).map((st) => (
          <li key={st.id}>
            <b>{st.displayName}</b> <small>({st.username})</small>{" "}
            <input type="password" placeholder="New password" value={newPass[st.id] ?? ""} onChange={(e) => setNewPass({ ...newPass, [st.id]: e.target.value })} />{" "}
            <button type="button" onClick={async () => { if ((newPass[st.id] ?? "").length < 8) { setError("Passwords need 8 to 100 characters."); return; } try { await resetPassword({ studentId: st.id, password: newPass[st.id] ?? "" }); setNewPass({ ...newPass, [st.id]: "" }); } catch (err) { setError(errText(err, "Could not change the password.")); } }}>Change password</button>{" "}
            <button type="button" onClick={() => { if (window.confirm(`Remove ${st.displayName}? Their login, homework, answers and marks are deleted for good.`)) void removeStudent({ id: st.id }); }}>Remove</button>{" "}
            <button type="button" onClick={() => setWeakOpen(weakOpen === st.id ? null : st.id)}>{weakOpen === st.id ? "Hide weak topics" : "Weak topics"}</button>
            {weakOpen === st.id ? <WeakTopics studentId={st.id} name={st.displayName} /> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

// Tutor: the topics one student gets wrong most, and a homework made from those mistakes.
function WeakTopics({ studentId, name }: { studentId: any; name: string }) {
  const data = useQuery(api.assignments.weakTopics, { studentId });
  const practise = useMutation(api.assignments.practiseMistakes);
  const [fresh, setFresh] = useState(2);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (data === undefined) return <p>Loading…</p>;
  if (data.topics.length === 0) return <p>Nothing handed in yet.</p>;
  return (
    <div style={{ margin: "6px 0 12px 16px" }}>
      <table>
        <thead><tr><th>Topic</th><th>Wrong / tried</th></tr></thead>
        <tbody>{data.topics.map((t) => <tr key={t.title}><td>{t.title}</td><td>{t.wrong} / {t.tried}</td></tr>)}</tbody>
      </table>
      <p>{data.wrongCount} wrong question(s) in total.</p>
      <label>New questions per topic{" "}
        <select value={fresh} onChange={(e) => setFresh(Number(e.target.value))}>
          {[0, 1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>{" "}
      <button type="button" disabled={data.wrongCount === 0} onClick={async () => {
        setMsg(null); setError(null);
        try {
          const r = await practise({ studentId, fresh });
          setMsg(`Made a practice homework of ${r.count} questions and sent it to ${name}.`);
        } catch (err) {
          setError(errText(err, "Could not make the homework."));
        }
      }}>Make practice homework</button>
      {msg ? <p>{msg}</p> : null}
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

// Owner: everyone who has signed up, what they have made, and their students.
const dayText = (t: number) => new Date(t).toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" });
function OwnerAccounts() {
  const rows = useQuery(api.users.listAccounts);
  const [open, setOpen] = useState<string | null>(null);
  if (rows === undefined) return <p>Loading…</p>;
  const tutors = rows.filter((r) => r.role === "tutor");
  return (
    <section>
      <h2>Accounts</h2>
      <ChangePassword />
      <p>{tutors.length} tutor{tutors.length === 1 ? "" : "s"}. Newest sign-ups first. Open an account for its counts and students.</p>
      <div style={{ overflowX: "auto" }}>
        <table className="accounts">
          <thead><tr><th>Email</th><th>Username</th><th>Role</th><th>Signed up</th><th></th></tr></thead>
          <tbody>
            {rows.flatMap((r) => [
              <tr key={r.id}>
                <td>{r.username ?? "—"}</td><td>{r.displayName ?? "—"}</td><td>{r.role}</td><td>{dayText(r.joined)}</td>
                <td><button type="button" onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? "Hide" : "Details"}</button></td>
              </tr>,
              ...(open === r.id ? [<tr key={r.id + "-detail"}><td colSpan={5}><AccountDetail userId={r.id} />{r.role === "tutor" ? <ResetTutor userId={r.id} name={r.displayName ?? r.username ?? "this tutor"} /> : null}</td></tr>] : []),
            ])}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function AccountDetail({ userId }: { userId: any }) {
  const d = useQuery(api.users.accountDetail, { userId });
  if (d === undefined) return <p>Loading…</p>;
  if (d === null) return <p>Not found.</p>;
  return (
    <div>
      <p>Last made something: {dayText(d.lastMade)} · Students: {d.students.length} · Homework given: {d.homeworkGiven} · Handed in: {d.homeworkDone} · Sets: {d.sets} · Lesson plans: {d.plans} · Own questions: {d.questions}</p>
      <ul>{d.students.map((s) => <li key={s.username}>{s.displayName} <small>({s.username}, added {dayText(s.joined)})</small></li>)}</ul>
    </div>
  );
}
// Owner: a new password for a tutor who forgot theirs. Shown as typed, so the owner can pass it on.
function ResetTutor({ userId, name }: { userId: any; name: string }) {
  const reset = useAction(api.auth.resetTutorPassword);
  const [password, setPassword] = useState("");
  const [say, setSay] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!window.confirm(`Give ${name} a new password? They are signed out everywhere, and the old password stops working.`)) return;
        try { await reset({ userId, password }); setPassword(""); setSay({ ok: true, text: `Done. Give ${name} the new password, and ask them to change it after signing in.` }); }
        catch (err) { setSay({ ok: false, text: errText(err, "Could not set the password.") }); }
      }}
    >
      <label>Forgot their password? Type a new one for {name} <input value={password} onChange={(e) => { setPassword(e.target.value); setSay(null); }} minLength={DEFAULT_MIN_PASSWORD_LENGTH} maxLength={100} autoComplete="off" required /></label>
      <button type="submit">Set new password</button>
      {say ? <p role={say.ok ? "status" : "alert"}>{say.text}</p> : null}
    </form>
  );
}
// Tutor: build a set from their question bank, send it to students, and mark what comes back.
function SetsPanel() {
  const sets = useQuery(api.assignments.listSets);
  const bank = useQuery(api.lessons.listMyQuestions);
  const students = useQuery(api.students.listMyStudents);
  const createSet = useMutation(api.assignments.createSet);
  const deleteSet = useMutation(api.assignments.deleteSet);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<"quiz" | "worksheet" | "test" | "homework">("homework");
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <section>
      <h2>Homework, worksheets and tests</h2>
      <TopicSetBuilder />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          setError(null);
          try {
            await createSet({ title, kind, questionIds: picked as any });
            setTitle(""); setPicked([]);
          } catch (err) { setError(errText(err, "Could not make the set.")); } finally { setBusy(false); }
        }}
      >
        <label>Set name <input value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
        <label>Kind
          <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="homework">Homework</option><option value="worksheet">Worksheet</option><option value="test">Test</option><option value="quiz">Quiz</option>
          </select>
        </label>
        <fieldset>
          <legend>Questions from my bank</legend>
          {(bank ?? []).length === 0 ? <p>Add questions to your bank first.</p> : null}
          {(bank ?? []).map((item) => (
            <label key={item._id} style={{ display: "block" }}>
              <input type="checkbox" checked={picked.includes(item._id)} onChange={(e) => setPicked(e.target.checked ? [...picked, item._id] : picked.filter((x) => x !== item._id))} />{" "}
              <Txt s={(item.data as { q?: string }).q} />
            </label>
          ))}
        </fieldset>
        <button type="submit" disabled={picked.length === 0}>Make set ({picked.length} questions)</button>
        {error ? <p role="alert">{error}</p> : null}
      </form>
      {(sets ?? []).map((st) => <SetCard key={st.id} set={st} students={students ?? []} onDelete={() => void deleteSet({ quizId: st.id })} />)}
    </section>
  );
}

// Tutor: make a set from shared lesson topics. Main total by default; advanced settings set each topic's count and difficulty.
function TopicSetBuilder() {
  const me = useQuery(api.users.me);
  const isOwner = me?.role === "owner";
  const ownerCourses = useQuery(api.lessons.listCoursesForOwner, isOwner ? {} : "skip");
  const myCourses = useQuery(api.lessons.listMyCourses, isOwner ? "skip" : {});
  const courses = isOwner ? ownerCourses : myCourses;
  const [only, setOnly] = useState("");
  // One course at a time: the topic counts are read only once a course is picked.
  const bank = useQuery(api.topicSets.topicBank, only ? { only } : "skip");
  const [busy, setBusy] = useState(false);
  const build = useMutation(api.topicSets.buildTopicSet);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<"quiz" | "worksheet" | "test" | "homework">("test");
  const [total, setTotal] = useState(10);
  const [advanced, setAdvanced] = useState(false);
  const [picked, setPicked] = useState<Record<string, { count: number; diff: string }>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = (t: { courseKey: string; topicId: string }) => t.courseKey + "|" + t.topicId;
  const toggle = (t: any, on: boolean) => {
    const next = { ...picked };
    if (on) next[key(t)] = { count: Math.max(1, Math.round(total / Math.max(1, Object.keys(picked).length + 1))), diff: "any" };
    else delete next[key(t)];
    setPicked(next);
  };
  const rowsFor = () => Object.entries(picked).map(([k, v]) => { const [courseKey, topicId] = k.split("|"); return { courseKey, topicId, count: v.count, diff: v.diff }; });
  const advancedTotal = Object.values(picked).reduce((n, v) => n + v.count, 0);
  return (
    <div style={{ border: "1px solid #ccc", padding: 8, margin: "12px 0" }}>
      <h3>Make a set from lesson topics</h3>
      {(courses ?? []).length ? (
        <label>Course{" "}
          <select value={only} onChange={(e) => { setOnly(e.target.value); setPicked({}); }}>
            <option value="">Choose a course…</option>
            {(courses ?? []).map((c: any) => <option key={c.key} value={c.key}>{c.level} {c.group}</option>)}
          </select>
        </label>
      ) : <p>No lesson topics have been shared with you yet.</p>}
      {(bank ?? []).map((t: any) => (
        <div key={key(t)} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <label><input type="checkbox" checked={!!picked[key(t)]} onChange={(e) => toggle(t, e.target.checked)} /> {t.subject} · {t.level}: {t.title}</label>
          <small>available: {t.counts.any} (easy {t.counts.easy}, medium {t.counts.medium}, hard {t.counts.hard}, real {t.counts.real})</small>
          {advanced && picked[key(t)] ? (
            <>
              <label>Questions <input type="number" min={0} max={40} value={picked[key(t)].count} onChange={(e) => setPicked({ ...picked, [key(t)]: { ...picked[key(t)], count: Number(e.target.value) } })} /></label>
              <label>Difficulty
                <select value={picked[key(t)].diff} onChange={(e) => setPicked({ ...picked, [key(t)]: { ...picked[key(t)], diff: e.target.value } })}>
                  <option value="any">Any</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option><option value="real">Real-world</option>
                </select>
              </label>
            </>
          ) : null}
        </div>
      ))}
      <div style={{ marginTop: 8 }}>
        <label>Set name <input value={title} onChange={(e) => setTitle(e.target.value)} /></label>{" "}
        <label>Kind
          <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="homework">Homework</option><option value="worksheet">Worksheet</option><option value="test">Test</option><option value="quiz">Quiz</option>
          </select>
        </label>{" "}
        {advanced ? <span>Total: {advancedTotal} questions (from the topic settings)</span> : <label>Total questions <input type="number" min={1} max={100} value={total} onChange={(e) => setTotal(Number(e.target.value))} /></label>}{" "}
        <label><input type="checkbox" checked={advanced} onChange={(e) => setAdvanced(e.target.checked)} /> Advanced: set each topic's questions and difficulty</label>
      </div>
      <button type="button" disabled={Object.keys(picked).length === 0 || busy} onClick={async () => {
        if (busy) return;
        setBusy(true); setError(null); setMsg(null);
        try {
          const r = await build({ title, kind, total, advanced, rows: rowsFor() });
          setMsg(`Made a set with ${r.count} questions.` + (r.shortfall.length ? " Not enough questions for: " + r.shortfall.join("; ") : ""));
        } catch (err) { setError(errText(err, "Could not make the set.")); } finally { setBusy(false); }
      }}>Make set from topics</button>
      {msg ? <p>{msg}</p> : null}
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

type SetSummary = { id: any; title: string; kind: string; questions: { q: string; marks: number }[] };
function SetCard({ set, students, onDelete }: { set: SetSummary; students: { id: any; displayName: string; username: string }[]; onDelete: () => void }) {
  const assign = useMutation(api.assignments.assign);
  const [who, setWho] = useState<string[]>([]);
  const [dueAt, setDueAt] = useState("");
  const [reveal, setReveal] = useState<"instant" | "after_review">("instant");
  const [msg, setMsg] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <div style={{ border: "1px solid #ccc", margin: "12px 0", padding: 8 }}>
      <b>{set.title}</b> <small>({set.kind}, {set.questions.length} questions, {set.questions.reduce((n, q) => n + q.marks, 0)} marks)</small>{" "}
      <button type="button" onClick={() => { if (window.confirm(deleteSetText(set.title))) onDelete(); }}>Delete set</button>{" "}
      <button type="button" onClick={() => setOpen(!open)}>{open ? "Hide" : "Assign and mark"}</button>
      {open ? (
        <div>
          <fieldset>
            <legend>Send to</legend>
            {students.length === 0 ? <p>Add students first.</p> : null}
            {students.map((st) => (
              <label key={st.id} style={{ display: "block" }}>
                <input type="checkbox" checked={who.includes(st.id)} onChange={(e) => setWho(e.target.checked ? [...who, st.id] : who.filter((x) => x !== st.id))} /> {st.displayName} ({st.username})
              </label>
            ))}
          </fieldset>
          <label>Due <input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} /></label>{" "}
          <label>Students see answers
            <select value={reveal} onChange={(e) => setReveal(e.target.value as typeof reveal)}>
              <option value="instant">Straight away (right or wrong)</option>
              <option value="after_review">After I have marked it</option>
            </select>
          </label>{" "}
          <button type="button" disabled={who.length === 0} onClick={async () => {
            setMsg(null);
            try {
              const n = await assign({ quizId: set.id, studentIds: who as any, dueAt: dueAt ? new Date(dueAt).getTime() : undefined, reveal });
              setMsg(n ? `Sent to ${n} student(s).` : "Every student you picked already has this set.");
              setWho([]);
            } catch (e) { setMsg(errText(e, "Could not send the set. Try again.")); }
          }}>Send</button>
          {msg ? <p>{msg}</p> : null}
          <SetResults quizId={set.id} />
        </div>
      ) : null}
    </div>
  );
}

// Tutor: each student's answers, with marks per question and feedback.
function SetResults({ quizId }: { quizId: any }) {
  const data = useQuery(api.assignments.results, { quizId });
  if (data === undefined) return <p>Loading…</p>;
  if (data.rows.length === 0) return <p>Not sent to anyone yet.</p>;
  return (
    <div>
      {/* The key changes when work arrives, so the boxes restart from the new answers. */}
      {data.rows.map((r) => <ReviewRow key={r.assignmentId + (r.submission ? "-in" : "-out")} row={r} questions={data.questions} />)}
    </div>
  );
}

type MarksDraft = { scores: number[]; feedback: string; stamp: string };
function ReviewRow({ row, questions }: { row: any; questions: { q: string; answer: string; marks: number; svg?: string }[]; }) {
  const review = useMutation(api.assignments.review);
  const sub = row.submission;
  // Boxes start from a typed draft, else the saved marks, else the automatic ones. Drafts survive a tab change or refresh.
  const key = draftKey("marks", row.assignmentId);
  // A draft is used only if the saved marks have not changed since it began; otherwise the saved marks win.
  const base = JSON.stringify([sub?.marks ?? null, sub?.feedback ?? ""]);
  const kept = readDraft<MarksDraft>(key);
  const useKept = !!keptFor(kept, base);
  if (kept && !useKept) clearDraft(key);
  const [scores, setScores] = useState<number[]>(() => (useKept ? kept!.scores : sub?.marks ?? questions.map((q, i) => (sub && answerMatches(sub.answers[i], q.q, q.answer) ? q.marks : 0))));
  const [feedback, setFeedback] = useState<string>(() => (useKept ? kept!.feedback : sub?.feedback ?? ""));
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <div style={{ borderTop: "1px solid #eee", padding: "6px 0" }}>
      <b>{row.name}</b> <small>({row.username})</small> — {!sub ? "not handed in" : sub.reviewed ? `marked ${sub.score}/${sub.total}` : `handed in, auto ${sub.score}/${sub.total}, not marked yet`}
      {sub ? (
        <div>
          {questions.map((q, i) => (
            <div key={i}>
              <Pic svg={q.svg} />
              <p>{i + 1}. <Txt s={q.q} /></p>
              <p>Their answer: <b>{sub.answers[i] || "(blank)"}</b> · Correct answer: <Txt s={q.answer} /></p>
              <label>Marks <input type="number" min={0} max={q.marks} value={scores[i]} onChange={(e) => { const next = scores.map((x, j) => (j === i ? Number(e.target.value) : x)); setScores(next); writeDraft(key, { scores: next, feedback, stamp: base }); }} /> / {q.marks}</label>
            </div>
          ))}
          <label>Feedback <textarea value={feedback} onChange={(e) => { setFeedback(e.target.value); writeDraft(key, { scores, feedback: e.target.value, stamp: base }); }} rows={2} /></label>
          <button type="button" onClick={() => { setErr(null); setSaved(false); void review({ assignmentId: row.assignmentId, scores, feedback }).then(() => { clearDraft(key); setSaved(true); }, (e) => setErr(errText(e, "Could not save the marks. Try again."))); }}>Save marks</button>
          {saved ? <p>Marks saved.</p> : null}
          {err ? <p role="alert">{err}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

// Tutor: their own lesson plans. A plan can start from a lesson topic the owner has shared with them.
type PlanDraft = { id?: any; stamp?: string; title: string; subject: string; level: string; minutes: number; objectives: string; steps: { minutes: number; activity: string; materials: string }[]; exitCheck: string; notes: string; keyWords: string };
// Key words are edited as "term: meaning" lines and become flashcards.
const parseWords = (s: string) => s.split("\n").map((line) => { const i = line.indexOf(":"); return i < 0 ? { term: line.trim(), meaning: "" } : { term: line.slice(0, i).trim(), meaning: line.slice(i + 1).trim() }; }).filter((k) => k.term && k.meaning);
const wordsText = (ks?: { term: string; meaning: string }[]) => (ks ?? []).map((k) => k.term + ": " + k.meaning).join("\n");
const blankPlan = (): PlanDraft => ({ title: "", subject: "", level: "", minutes: 60, objectives: "", steps: [{ minutes: 10, activity: "", materials: "" }], exitCheck: "", notes: "", keyWords: "" });

const planKey = (id?: any) => draftKey("plan", id ? String(id) : "new");
// Pick a shared course, then one of its topics: a course's titles are read only once it is picked.
function TopicPicker({ courses, onPick }: { courses: { key: string; subject: string; level: string }[]; onPick: (key: string) => void }) {
  const [course, setCourse] = useState("");
  const titles = useQuery(api.lessons.courseTitles, course ? { courseKey: course } : "skip");
  return (
    <>
      <label>Start from a shared lesson topic: course
        <select value={course} onChange={(e) => setCourse(e.target.value)}>
          <option value="">Choose a course…</option>
          {courses.map((c) => <option key={c.key} value={c.key}>{c.subject} · {c.level}</option>)}
        </select>
      </label>
      {course && titles ? (
        <label>Topic
          <select defaultValue="" onChange={(e) => onPick(course + "|" + e.target.value)}>
            <option value="">Choose a topic…</option>
            {titles.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </label>
      ) : null}
    </>
  );
}
function PlansPanel() {
  const plans = useQuery(api.plans.listMyPlans);
  const courses = useQuery(api.lessons.listMyCourses);
  const savePlan = useMutation(api.plans.savePlan);
  const deletePlan = useMutation(api.plans.deletePlan);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [restored, setRestored] = useState(false);
  // A change to the draft is kept, so leaving the tab or refreshing does not lose it. Opening a plan writes nothing.
  const edit = (next: PlanDraft) => { setSaved(false); setDraft(next); writeDraft(planKey(next.id), next); };
  const convex = useConvex();
  const startFromTopic = async (key: string) => {
    if (!key || !draft) return;
    const [courseKey, topicId] = key.split("|");
    const c = (courses ?? []).find((x) => x.key === courseKey);
    const info = c ? await convex.query(api.lessons.topicInfo, { courseKey, topicId }) : null;
    if (!c || !info) return;
    const goals: string[] = Array.isArray(info.data?.tutor?.goals) ? info.data.tutor.goals.map(String) : [];
    const words: string[] = Array.isArray(info.data?.words) ? info.data.words.filter((w: unknown) => Array.isArray(w) && w.length >= 2).map((w: unknown[]) => String(w[0]) + ": " + String(w[1])) : [];
    edit({ ...draft, title: draft.title || info.title, subject: c.subject, level: c.level, objectives: goals.join("\n"), keyWords: draft.keyWords || words.join("\n") });
  };
  // Edit: a kept draft is used only if the plan has not been saved since the draft began; otherwise the saved plan is used.
  const openPlan = (p: any) => {
    const stamp = String(p.updatedAt ?? p._creationTime);
    const saved: PlanDraft = { id: p._id, stamp, title: p.title, subject: p.subject, level: p.level, minutes: p.minutes, objectives: p.objectives.join("\n"), steps: p.steps, exitCheck: p.exitCheck, notes: p.notes, keyWords: wordsText(p.keyWords) };
    const kept = readDraft<PlanDraft>(planKey(p._id));
    setRestored(false);
    const current = keptFor(kept, stamp);
    if (current) setDraft(current);
    else { clearDraft(planKey(p._id)); setDraft(saved); }
  };
  if (draft) {
    const set = (patch: Partial<PlanDraft>) => edit({ ...draft, ...patch });    return (
      <section>
        <h2>{draft.id ? "Edit lesson plan" : "New lesson plan"}</h2>
        {restored && !draft.id ? <p>A draft from earlier was restored. <button type="button" onClick={() => { clearDraft(planKey()); setRestored(false); setDraft(blankPlan()); }}>Start blank</button></p> : null}
        {(courses ?? []).length > 0 ? <TopicPicker courses={courses ?? []} onPick={(k) => void startFromTopic(k)} /> : null}
        <form onSubmit={async (e) => {
          e.preventDefault(); if (busy) return; setBusy(true); setError(null); setSaved(false);
          try {
            const id = await savePlan({
              id: draft.id, title: draft.title, subject: draft.subject, level: draft.level, minutes: draft.minutes,
              objectives: draft.objectives.split("\n"), steps: draft.steps, exitCheck: draft.exitCheck, notes: draft.notes,
              keyWords: parseWords(draft.keyWords),
            });
            clearDraft(planKey()); if (draft.id) clearDraft(planKey(draft.id)); setDraft({ ...draft, id, stamp: undefined }); setRestored(false); setSaved(true);
          } catch (err) { setError(errText(err, "Could not save the plan.")); } finally { setBusy(false); }
        }}>
          <label>Title <input value={draft.title} onChange={(e) => set({ title: e.target.value })} required /></label>
          <label>Subject <input value={draft.subject} onChange={(e) => set({ subject: e.target.value })} /></label>
          <label>Level <input value={draft.level} onChange={(e) => set({ level: e.target.value })} /></label>
          <label>Total minutes <input type="number" min={5} max={300} value={draft.minutes} onChange={(e) => set({ minutes: Number(e.target.value) })} /></label>
          <label>Learning goals (one per line)<textarea rows={3} value={draft.objectives} onChange={(e) => set({ objectives: e.target.value })} /></label>
          <h3>Steps</h3>
          {draft.steps.map((st, i) => (
            <div key={i} style={{ border: "1px solid #ddd", padding: 6, margin: "6px 0" }}>
              <label>Minutes <input type="number" min={0} value={st.minutes} onChange={(e) => set({ steps: draft.steps.map((x, j) => (j === i ? { ...x, minutes: Number(e.target.value) } : x)) })} /></label>{" "}
              <label>What happens <input value={st.activity} onChange={(e) => set({ steps: draft.steps.map((x, j) => (j === i ? { ...x, activity: e.target.value } : x)) })} /></label>{" "}
              <label>Materials <input value={st.materials} onChange={(e) => set({ steps: draft.steps.map((x, j) => (j === i ? { ...x, materials: e.target.value } : x)) })} /></label>{" "}
              <button type="button" onClick={() => set({ steps: draft.steps.filter((_, j) => j !== i) })} disabled={draft.steps.length === 1}>Remove step</button>
            </div>
          ))}
          <button type="button" onClick={() => set({ steps: [...draft.steps, { minutes: 10, activity: "", materials: "" }] })}>Add step</button>
          <p>Planned: {draft.steps.reduce((n, x) => n + (Number(x.minutes) || 0), 0)} of {draft.minutes} minutes</p>
          <label>Check for understanding at the end<textarea rows={2} value={draft.exitCheck} onChange={(e) => set({ exitCheck: e.target.value })} /></label>
          <label>Notes for next time<textarea rows={2} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
          <label>Key words for flashcards (one per line, as term: meaning)<textarea rows={4} value={draft.keyWords} onChange={(e) => set({ keyWords: e.target.value })} placeholder="numerator: the top number of a fraction" /></label>
          <button type="submit" disabled={busy}>Save plan</button>{" "}
          <button type="button" onClick={() => { setDraft(null); setError(null); setSaved(false); }}>Back to my plans</button>
          {saved ? <p>Saved.</p> : null}
          {error ? <p role="alert">{error}</p> : null}
        </form>
      </section>
    );
  }

  return (
    <section>
      <h2>My lesson plans</h2>
      <button type="button" onClick={() => { const d = readDraft<PlanDraft>(planKey()); setRestored(!!d); setDraft(d ?? blankPlan()); }}>New lesson plan</button>
      {plans === undefined ? <p>Loading…</p> : null}
      {plans && plans.length === 0 ? <p>No plans yet. Start a new one, or start from a lesson topic you have been shared.</p> : null}
      <ul>
        {(plans ?? []).map((p) => (
          <li key={p._id}>
            <b>{p.title}</b> <small>{p.subject} · {p.level} · {p.minutes} min · {p.steps.length} steps</small>{" "}
            <button type="button" onClick={() => openPlan(p)}>Edit</button>{" "}
            <button type="button" onClick={() => { if (window.confirm(deletePlanText(p.title))) void deletePlan({ id: p._id }); }}>Delete</button>{" "}
            <PlanSlides p={p} planId={p._id} />
          </li>
        ))}
      </ul>
    </section>
  );
}

// Student: sign in with the username and password from their tutor, then see who is signed in.
const STUDENT_KEY = "snowdrop-student-token";
// Student: their homework, worksheets and tests. Answers are hidden until the tutor's setting shows them.
function StudentSets({ token }: { token: string }) {
  const items = useQuery(api.assignments.myAssignments, { token });
  if (items === undefined) return <p>Loading…</p>;
  if (items.length === 0) return <p>Nothing set yet.</p>;
  return <div>{items.map((a) => <StudentSet key={a.assignmentId} a={a} token={token} />)}</div>;
}

function StudentSet({ a, token }: { a: any; token: string }) {
  const submit = useMutation(api.assignments.submit);
  // Typed answers are kept per assignment until hand-in, so a tab change or refresh does not lose them.
  const key = draftKey("answers", a.assignmentId);
  const [answers, setAnswers] = useState<string[]>(() => { const d = readDraft<string[]>(key); return Array.isArray(d) && d.length === a.questions.length ? d : a.questions.map(() => ""); });
  const typeAnswers = (next: string[]) => { setAnswers(next); writeDraft(key, next); };
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const label = a.status === "todo" ? "To do" : a.status === "submitted" ? (a.reveal === "instant" ? "Handed in, checked automatically (your tutor may still mark it)" : "Handed in, waiting for your tutor") : "Marked";
  return (
    <div style={{ border: "1px solid #ccc", margin: "12px 0", padding: 8 }}>
      <b>{a.title}</b> <small>({a.kind}{a.dueAt ? `, due ${new Date(a.dueAt).toLocaleString()}` : ""})</small> — {label}
      {a.status === "marked" || (a.score !== null && a.status !== "todo") ? <p>Score: {a.score} / {a.total}</p> : null}
      {a.feedback ? <p>Feedback: {a.feedback}</p> : null}
      <ol>
        {a.questions.map((q: any, i: number) => (
          <li key={i}>
            <Pic svg={q.svg} />
            <p><Txt s={q.q} /> <small>({q.marks} {q.marks === 1 ? "mark" : "marks"})</small></p>
            {a.status === "todo" && q.choices ? (
              <div role="group" aria-label={`Answer ${i + 1}`}>
                {q.choices.map((x: string, n: number) => { const v = `${"ABCD"[n]}. ${x}`; return <button key={n} type="button" aria-pressed={answers[i] === v} style={{ display: "block", margin: "4px 0" }} onClick={() => typeAnswers(answers.map((y, j) => (j === i ? v : y)))}>{v}</button>; })}
              </div>
            ) : a.status === "todo" ? (
              <textarea rows={2} maxLength={2000} value={answers[i]} onChange={(e) => typeAnswers(answers.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Answer ${i + 1}`} />
            ) : (
              <>
                <p>Your answer: {q.yourAnswer || "(blank)"}{q.correct !== null ? <>{" · Correct answer: "}<Txt s={q.correct} /></> : null}</p>
                {q.choices ? <ul style={{ listStyle: "none", padding: 0 }}>{q.choices.map((x: string, n: number) => <li key={n}><b>{"ABCD"[n]}.</b> {x}</li>)}</ul> : null}
              </>
            )}
          </li>
        ))}
      </ol>
      {a.status === "todo" ? (
        <>
          <button type="button" disabled={busy} onClick={async () => { if (busy) return; setBusy(true); setErr(null); try { await submit({ token, assignmentId: a.assignmentId, answers }); clearDraft(key); } catch (e) { setErr(errText(e, "Could not hand in.")); } finally { setBusy(false); } }}>Hand in</button>
          {err ? <p role="alert">{err}</p> : null}
        </>
      ) : null}
    </div>
  );
}

function StudentPage() {
  const [token, setToken] = useState<string | null>(() => storeGet(STUDENT_KEY));
  const me = useQuery(api.students.studentMe, token ? { token } : "skip");
  const signIn = useAction(api.studentAuth.studentSignIn);
  const { signOut } = useAuthActions();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sad, setSad] = useState(0);
  if (token && me) return <GoHome />;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        justSignedIn = true;
        try {
          const t = await signIn({ username, password });
          // The student who signs in last wins on this device: a tutor signed in here is signed out first.
          await signOut().catch(() => undefined);
          storeSet(STUDENT_KEY, t); // if storage is blocked, the sign-in still lasts for this visit
          setToken(t);
        } catch (err) {
          justSignedIn = false;
          setSad((n) => n + 1);
          setError("Could not sign in. Check your username and password. After 10 wrong tries, wait 15 minutes.");
        }
      }}
    >
      <Brand key={sad} mood={sad ? "sad" : undefined} />
      <h1>Student sign in</h1>
      <p className="auth-links"><a href="/tutor/">I'm a tutor</a> · <a href="/">Back to the toolkit</a></p>
      <p className="auth-sub">Use the username and password your tutor gave you.</p>
      <label>Username <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" /></label>
      <label>Password <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setSad(0); }} required autoComplete="current-password" /></label>
      <button type="submit">Sign in</button>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  );
}

function TutorApp() {
  const { isLoading } = useConvexAuth();
  if (isLoading) return <p>Loading…</p>;
  return (
    <ErrorBox>
      <main>
        <Unauthenticated><SignIn /></Unauthenticated>
        <Authenticated><Room /></Authenticated>
      </main>
    </ErrorBox>
  );
}

// The student page is separate from the tutor room, and does not need a tutor account.
export function App() {
  // The home page switches between the tutor and student sign-in by changing the hash, so listen for it.
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  if (hash === "#student") return <ErrorBox><main><StudentPage /></main></ErrorBox>;
  // A shared copy of slides opens from a link without signing in.
  if (hash.startsWith("#share/")) return <ErrorBox><main><SharedSlides token={hash.slice(7)} /></main></ErrorBox>;
  return <TutorApp />;
}

