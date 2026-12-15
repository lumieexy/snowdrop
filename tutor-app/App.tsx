import { Component, ReactNode, useEffect, useRef, useState } from "react";
import { Authenticated, Unauthenticated, useConvexAuth } from "convex/react";
import { useSignInWithUsernamePassword, useSignUpWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import { api } from "../convex/_generated/api";
import { useQuery, useMutation, useAction, useConvex } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { OwnerFeedback } from "./Feedback";
import OwnerVisits from "./OwnerVisits";
import { SlideButtons } from "./Slides";
import { cleanSvg, planSlides, topicSlides, PlanLike } from "./slideDeck";

// The snowdrop mark shown above the sign-in forms.
function Brand() {
  return (
    <svg className="auth-brand" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="#161921" stroke="#A9DDF3" strokeWidth="1.4" />
      <path d="M20 36 V21" stroke="#9FE3C4" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M20 31 C14.5 30.5 11.5 27 11 23 C15.5 23 19 26 20 31Z" fill="#9FE3C4" opacity=".75" />
      <path d="M20 28 C25.5 27.5 28.5 24 29 20 C24.5 20 21 23 20 28Z" fill="#9FE3C4" opacity=".55" />
      <ellipse cx="20" cy="13" rx="3.3" ry="5.2" fill="#ECE8E3" />
      <ellipse cx="15.2" cy="16.6" rx="2.9" ry="4.5" transform="rotate(-24 15.2 16.6)" fill="#ECE8E3" />
      <ellipse cx="24.8" cy="16.6" rx="2.9" ry="4.5" transform="rotate(24 24.8 16.6)" fill="#ECE8E3" />
      <circle cx="20" cy="15.5" r="1" fill="#E3A1B4" />
    </svg>
  );
}

function SignIn() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { signIn, pending: inPending } = useSignInWithUsernamePassword(api.auth);
  const { signUp, pending: upPending } = useSignUpWithUsernamePassword(api.auth);
  const pending = inPending || upPending;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        const result = mode === "in" ? await signIn({ username, password }) : await signUp({ username, password });
        if (result.status !== "complete") {
          setError("Could not " + (mode === "in" ? "sign in" : "create the account") + ". Check your details and try again.");
        }
      }}
    >
      <Brand />
      <h1>{mode === "in" ? "Tutor sign in" : "Create a tutor account"}</h1>
      <p className="auth-sub">{mode === "in" ? "Welcome back. Your lessons and students are waiting." : "Make a free tutor room in a minute."}</p>
      <p className="auth-links"><a href="#student">I'm a student</a> · <a href="/">Back to the toolkit</a></p>
      <label>
        Email
        <input type="email" value={username} onChange={(e) => setUsername(e.target.value)} required disabled={pending} />
      </label>
      <label>
        Password
        <input type="password" minLength={DEFAULT_MIN_PASSWORD_LENGTH} value={password} onChange={(e) => setPassword(e.target.value)} required disabled={pending} />
      </label>
      {error ? <p role="alert">{error}</p> : null}
      <button type="submit" disabled={pending}>{mode === "in" ? "Sign in" : "Create account"}</button>
      <p>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "New tutor? Create an account" : "Already have an account? Sign in"}
        </button>
      </p>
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
  useEffect(() => { window.location.replace("/"); }, []);
  return <p>Signed in. Opening the toolkit…</p>;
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
        { label: "Lesson settings", node: <><TutorSettings /><SharedLessons /><SharedPlans /></> },
        { label: "Question bank", node: <QuestionBank /> },
        { label: "Students", node: <StudentsPanel /> },
        { label: "Homework & worksheets", node: <SetsPanel /> },
        { label: "Lesson plans", node: <PlansPanel /> },
      ];
}

// On the toolkit page: nothing when signed out; a tab bar when a tutor, the owner or a student is signed in.
export function HomeRoom() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STUDENT_KEY));
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const student = useQuery(api.students.studentMe, token ? { token } : "skip");
  const { signOut } = useAuthActions();
  const studentSignOut = useMutation(api.students.studentSignOut);
  let tabs: { label: string; node: ReactNode }[] | null = null;
  let who = "";
  let leave = async () => {};
  if (!isLoading && isAuthenticated && me) {
    tabs = roleTabs(me.role);
    who = me.role === "owner" ? "the owner" : "a tutor";
    leave = async () => { await signOut(); };
  } else if (token && student) {
    tabs = [{ label: "Homework", node: <StudentSets token={token} /> }];
    who = student.displayName;
    leave = async () => { await studentSignOut({ token }); localStorage.removeItem(STUDENT_KEY); setToken(null); };
  }
  const signedIn = tabs !== null;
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
      {(all[i] ?? all[0]).node}
    </div>
  );
}

// Tutor: the name the owner sees in the sharing list.
function TutorSettings() {
  const setName = useMutation(api.lessons.setDisplayName);
  const [name, setNameText] = useState("");
  const [saved, setSaved] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await setName({ name });
        setSaved(true);
      }}
    >
      <label>
        Your name (shown to the owner)
        <input value={name} onChange={(e) => { setNameText(e.target.value); setSaved(false); }} required />
      </label>
      <button type="submit">Save name</button>
      {saved ? <span> Saved.</span> : null}
    </form>
  );
}

// One lesson topic: the hook, learn cards, worked examples and tutor notes.
type Topic = { id: string; title: string; data: any };
// Tool names for slides, from the toolkit already loaded on the page (window.TT).
const toolName = (id: string) => (window as unknown as { TT?: { tools?: Record<string, { name?: string }> } }).TT?.tools?.[id]?.name ?? id;
// Slides and PowerPoint buttons for one lesson plan.
const PlanSlides = ({ p }: { p: PlanLike }) => <SlideButtons name={p.title} make={() => planSlides(p)} />;

function Pic({ svg, cap }: { svg?: unknown; cap?: unknown }) {
  if (typeof svg !== "string" || !svg.trim().startsWith("<svg")) return null;
  return (
    <figure className="lesson-pic">
      <div dangerouslySetInnerHTML={{ __html: cleanSvg(svg) }} />
      {cap ? <figcaption>{String(cap)}</figcaption> : null}
    </figure>
  );
}

// A toolbox tool inside a lesson. The toolkit page has already loaded every tool (window.TT).
function LessonTool({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const TT = (window as unknown as { TT?: {
    tools?: Record<string, { name: string; mount: (el: HTMLElement) => void }>;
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
    if (open && tool && host.current) { const box = document.createElement("div"); host.current.append(box); tool.mount(box); (window as unknown as { TT?: { motion?: (el: HTMLElement) => void } }).TT?.motion?.(box); }
  }, [open, tool]);
  if (!tool) return <p><a href={"/#t/" + id}>Open the {id} tool</a></p>;
  return (
    <div className="lesson-tool">
      <button type="button" onClick={() => setOpen(!open)}>{open ? "Close" : "Try"} {tool.name}</button>
      {open ? <>{" "}<button type="button" onClick={() => void away("mini")}>Mini player</button>{TT?.canPop ? <>{" "}<button type="button" onClick={() => void away("pop")}>Pop out</button></> : null}</> : null}
      {open ? <div ref={host} className="tt-host" /> : null}
    </div>
  );
}

function TopicView({ t, course = "" }: { t: Topic; course?: string }) {
  const d = t.data ?? {};
  const list = (xs: unknown) => (Array.isArray(xs) ? xs : []);
  return (
    <details>
      <summary>{t.title}</summary>
      <p><SlideButtons name={t.title} make={() => topicSlides(t, course, toolName)} /></p>
      {d.hook ? <p><em>{String(d.hook)}</em></p> : null}
      {list(d.bigIdea).length ? <><h4>Big ideas</h4><ul>{list(d.bigIdea).map((x, i) => <li key={i}>{String(x)}</li>)}</ul></> : null}
      {list(d.learn).map((c: any, i: number) => (
        <div key={i}><b>{String(c?.h ?? "")}</b><p>{String(c?.p ?? "")}</p><Pic svg={c?.svg} cap={c?.cap} /></div>
      ))}
      {list(d.examples).length ? <><h4>Worked examples</h4>{list(d.examples).map((e: any, i: number) => (
        <div key={i}><p>{String(e?.q ?? "")}</p><Pic svg={e?.svg} /><ol>{list(e?.steps).map((st, j) => <li key={j}>{String(st)}</li>)}</ol><p><b>Answer:</b> {String(e?.answer ?? "")}</p></div>
      ))}</> : null}
      {list(d.tools).length ? <><h4>Try it</h4>{list(d.tools).map((id) => <LessonTool key={String(id)} id={String(id)} />)}</> : null}
      {list(d.words).length ? <p><b>Key words:</b> {list(d.words).map(String).join(", ")}</p> : null}
      {list(d.remember).length ? <><h4>Remember</h4><ul>{list(d.remember).map((x, i) => <li key={i}>{String(x)}</li>)}</ul></> : null}
      {d.tutor?.goals ? <><h4>Tutor notes: goals</h4><ul>{list(d.tutor.goals).map((x, i) => <li key={i}>{String(x)}</li>)}</ul></> : null}
    </details>
  );
}

// Tutor: the courses the owner has shared with this tutor, with full topic content.
function SharedLessons() {
  const courses = useQuery(api.lessons.listMyCourses);
  if (courses === undefined) return <p>Loading lessons…</p>;
  if (courses.length === 0) return <p>No lessons have been shared with you yet.</p>;
  return (
    <section>
      <h2>Lessons shared with you</h2>
      {courses.map((c) => (
        <div key={c.key}>
          <h3>{c.subject} · {c.level}</h3>
          {c.topics.map((t) => <TopicView key={t.id} t={t} course={c.subject + " · " + c.level} />)}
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
          {courses.map((c) => <option key={c.key} value={c.key}>{c.subject} · {c.level} ({c.topicCount} topics)</option>)}
        </select>
      </label>
      {key && topics === undefined ? <p>Loading lessons…</p> : null}
      {topics?.map((t) => <TopicView key={t.id} t={t} course={c ? c.subject + " · " + c.level : ""} />)}
    </section>
  );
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
  return (
    <section>
      <h2>My question bank</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          try {
            await addQuestion({ diff, data: { q, answer, marks, working } });
            setQ("");
            setAnswer("");
            setWorking("");
          } catch (err) {
            setError(err instanceof Error ? err.message : "Could not save the question.");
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
          <textarea value={q} onChange={(e) => setQ(e.target.value)} required rows={3} />
        </label>
        <label>
          Answer
          <input value={answer} onChange={(e) => setAnswer(e.target.value)} required />
        </label>
        <label>
          Working (optional)
          <textarea value={working} onChange={(e) => setWorking(e.target.value)} rows={2} />
        </label>
        <label>
          Marks
          <input type="number" min={1} max={20} value={marks} onChange={(e) => setMarks(Number(e.target.value))} required />
        </label>
        <button type="submit">Save question</button>
        {error ? <p role="alert">{error}</p> : null}
      </form>
      {questions === undefined ? <p>Loading…</p> : null}
      {questions && questions.length === 0 ? <p>No questions yet.</p> : null}
      <ul>
        {(questions ?? []).map((item) => (
          <li key={item._id}>
            <b>{String(item.diff)}</b> · {String((item.data as { q?: string }).q ?? "")}{" "}
            <em>Answer: {String((item.data as { answer?: string }).answer ?? "")}</em>{" "}
            <button type="button" onClick={() => void deleteQuestion({ id: item._id })}>Delete</button>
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
          <p><PlanSlides p={p} /></p>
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
  const [error, setError] = useState<string | null>(null);
  return (
    <section>
      <h2>My students</h2>
      <p>Students sign in at the student page with the username and password you set. Usernames use 3–20 lowercase letters, numbers or _.</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          setError(null);
          try {
            await createStudent({ username, displayName, password });
            form.reset(); // ask for permission again for the next student
            setUsername(""); setDisplayName(""); setPassword("");
          } catch (err) {
            setError(err instanceof Error ? err.message : "Could not add the student.");
          }
        }}
      >
        <label>Username <input value={username} onChange={(e) => setUsername(e.target.value)} required /></label>
        <label>Name shown to the student <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} /></label>
        <label>Password for the student <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></label>
        <label><input type="checkbox" required /> The student has agreed to this account, or a parent or guardian has if the student is under 13. They have seen the <a href="/privacy.html" target="_blank">privacy policy</a>.</label>
        <button type="submit">Add student</button>
        {error ? <p role="alert">{error}</p> : null}
      </form>
      {students === undefined ? <p>Loading…</p> : null}
      {students && students.length === 0 ? <p>No students yet.</p> : null}
      <ul>
        {(students ?? []).map((st) => (
          <li key={st.id}>
            <b>{st.displayName}</b> <small>({st.username})</small>{" "}
            <input type="password" placeholder="New password" value={newPass[st.id] ?? ""} onChange={(e) => setNewPass({ ...newPass, [st.id]: e.target.value })} />{" "}
            <button type="button" onClick={async () => { if ((newPass[st.id] ?? "").length < 8) { setError("Passwords need 8 to 100 characters."); return; } try { await resetPassword({ studentId: st.id, password: newPass[st.id] ?? "" }); setNewPass({ ...newPass, [st.id]: "" }); } catch (err) { setError(err instanceof Error ? err.message : "Could not change the password."); } }}>Change password</button>{" "}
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
          setError(err instanceof Error ? err.message : "Could not make the homework.");
        }
      }}>Make practice homework</button>
      {msg ? <p>{msg}</p> : null}
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

// Owner: everyone who has signed up, what they have made, and their students.
function OwnerAccounts() {
  const rows = useQuery(api.users.listAccounts);
  const day = (t: number) => new Date(t).toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" });
  if (rows === undefined) return <p>Loading…</p>;
  const tutors = rows.filter((r) => r.role === "tutor");
  return (
    <section>
      <h2>Accounts</h2>
      <p>{tutors.length} tutor{tutors.length === 1 ? "" : "s"} and {rows.reduce((n, r) => n + r.students.length, 0)} students. Newest sign-ups first.</p>
      <div style={{ overflowX: "auto" }}>
        <table className="accounts">
          <thead>
            <tr><th>Username</th><th>Name</th><th>Role</th><th>Signed up</th><th>Last made something</th><th>Students</th><th>Homework given</th><th>Handed in</th><th>Sets</th><th>Lesson plans</th><th>Own questions</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.username ?? "—"}</td><td>{r.displayName ?? "—"}</td><td>{r.role}</td><td>{day(r.joined)}</td><td>{day(r.lastMade)}</td>
                <td>{r.students.length}</td><td>{r.homeworkGiven}</td><td>{r.homeworkDone}</td><td>{r.sets}</td><td>{r.plans}</td><td>{r.questions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.filter((r) => r.students.length).map((r) => (
        <details key={r.id}>
          <summary>Students of {r.displayName ?? r.username ?? "an account"} ({r.students.length})</summary>
          <ul>{r.students.map((s) => <li key={s.username}>{s.displayName} <small>({s.username}, added {day(s.joined)})</small></li>)}</ul>
        </details>
      ))}
    </section>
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
  return (
    <section>
      <h2>Homework, worksheets and tests</h2>
      <TopicSetBuilder />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          try {
            await createSet({ title, kind, questionIds: picked as any });
            setTitle(""); setPicked([]);
          } catch (err) { setError(err instanceof Error ? err.message : "Could not make the set."); }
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
              {String((item.data as { q?: string }).q ?? "")}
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
  const courses = useQuery(api.lessons.listCoursesForOwner, isOwner ? {} : "skip");
  const [only, setOnly] = useState("");
  const bank = useQuery(api.topicSets.topicBank, isOwner && !only ? "skip" : { only: only || undefined });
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
      {isOwner ? (
        <label>Course{" "}
          <select value={only} onChange={(e) => { setOnly(e.target.value); setPicked({}); }}>
            <option value="">Choose a course…</option>
            {(courses ?? []).map((c: any) => <option key={c.key} value={c.key}>{c.level} {c.group}</option>)}
          </select>
        </label>
      ) : (bank ?? []).length === 0 ? <p>No lesson topics have been shared with you yet.</p> : null}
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
      <button type="button" disabled={Object.keys(picked).length === 0} onClick={async () => {
        setError(null); setMsg(null);
        try {
          const r = await build({ title, kind, total, advanced, rows: rowsFor() });
          setMsg(`Made a set with ${r.count} questions.` + (r.shortfall.length ? " Not enough questions for: " + r.shortfall.join("; ") : ""));
        } catch (err) { setError(err instanceof Error ? err.message : "Could not make the set."); }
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
      <button type="button" onClick={onDelete}>Delete set</button>{" "}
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
            const n = await assign({ quizId: set.id, studentIds: who as any, dueAt: dueAt ? new Date(dueAt).getTime() : undefined, reveal });
            setMsg(`Sent to ${n} student(s)`); setWho([]);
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
      {data.rows.map((r) => <ReviewRow key={r.assignmentId} row={r} questions={data.questions} />)}
    </div>
  );
}

function ReviewRow({ row, questions }: { row: any; questions: { q: string; answer: string; marks: number }[]; }) {
  const review = useMutation(api.assignments.review);
  const sub = row.submission;
  const [scores, setScores] = useState<number[]>(() => questions.map((q, i) => (sub ? (sub.answers[i] && sub.answers[i].trim().toLowerCase() === q.answer.trim().toLowerCase() ? q.marks : 0) : 0)));
  const [feedback, setFeedback] = useState<string>(sub?.feedback ?? "");
  return (
    <div style={{ borderTop: "1px solid #eee", padding: "6px 0" }}>
      <b>{row.name}</b> <small>({row.username})</small> — {!sub ? "not handed in" : sub.reviewed ? `marked ${sub.score}/${sub.total}` : `handed in, auto ${sub.score}/${sub.total}, not marked yet`}
      {sub ? (
        <div>
          {questions.map((q, i) => (
            <div key={i}>
              <p>{i + 1}. {q.q}</p>
              <p>Their answer: <b>{sub.answers[i] || "(blank)"}</b> · Correct answer: {q.answer}</p>
              <label>Marks <input type="number" min={0} max={q.marks} value={scores[i]} onChange={(e) => setScores(scores.map((x, j) => (j === i ? Number(e.target.value) : x)))} /> / {q.marks}</label>
            </div>
          ))}
          <label>Feedback <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={2} /></label>
          <button type="button" onClick={() => void review({ assignmentId: row.assignmentId, scores, feedback })}>Save marks</button>
        </div>
      ) : null}
    </div>
  );
}

// Tutor: their own lesson plans. A plan can start from a lesson topic the owner has shared with them.
type PlanDraft = { id?: any; title: string; subject: string; level: string; minutes: number; objectives: string; steps: { minutes: number; activity: string; materials: string }[]; exitCheck: string; notes: string; keyWords: string };
// Key words are edited as "term: meaning" lines and become flashcards.
const parseWords = (s: string) => s.split("\n").map((line) => { const i = line.indexOf(":"); return i < 0 ? { term: line.trim(), meaning: "" } : { term: line.slice(0, i).trim(), meaning: line.slice(i + 1).trim() }; }).filter((k) => k.term && k.meaning);
const wordsText = (ks?: { term: string; meaning: string }[]) => (ks ?? []).map((k) => k.term + ": " + k.meaning).join("\n");
const blankPlan = (): PlanDraft => ({ title: "", subject: "", level: "", minutes: 60, objectives: "", steps: [{ minutes: 10, activity: "", materials: "" }], exitCheck: "", notes: "", keyWords: "" });

function PlansPanel() {
  const plans = useQuery(api.plans.listMyPlans);
  const courses = useQuery(api.lessons.listMyCourses);
  const savePlan = useMutation(api.plans.savePlan);
  const deletePlan = useMutation(api.plans.deletePlan);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const startFromTopic = (key: string) => {
    if (!key || !draft) return;
    const [courseKey, topicId] = key.split("|");
    const c = (courses ?? []).find((x) => x.key === courseKey);
    const t = c?.topics.find((x) => x.id === topicId);
    if (!c || !t) return;
    const goals: string[] = Array.isArray(t.data?.tutor?.goals) ? t.data.tutor.goals.map(String) : [];
    const words: string[] = Array.isArray(t.data?.words) ? t.data.words.filter((w: unknown) => Array.isArray(w) && w.length >= 2).map((w: unknown[]) => String(w[0]) + ": " + String(w[1])) : [];
    setDraft({ ...draft, title: draft.title || t.title, subject: c.subject, level: c.level, objectives: goals.join("\n"), keyWords: draft.keyWords || words.join("\n") });
  };

  if (draft) {
    const set = (patch: Partial<PlanDraft>) => setDraft({ ...draft, ...patch });
    return (
      <section>
        <h2>{draft.id ? "Edit lesson plan" : "New lesson plan"}</h2>
        {(courses ?? []).length > 0 ? (
          <label>Start from a shared lesson topic
            <select defaultValue="" onChange={(e) => startFromTopic(e.target.value)}>
              <option value="">Choose a topic…</option>
              {(courses ?? []).flatMap((c) => c.topics.map((t) => <option key={c.key + "|" + t.id} value={c.key + "|" + t.id}>{c.subject} · {c.level}: {t.title}</option>))}
            </select>
          </label>
        ) : null}
        <form onSubmit={async (e) => {
          e.preventDefault(); setError(null); setSaved(false);
          try {
            const id = await savePlan({
              id: draft.id, title: draft.title, subject: draft.subject, level: draft.level, minutes: draft.minutes,
              objectives: draft.objectives.split("\n"), steps: draft.steps, exitCheck: draft.exitCheck, notes: draft.notes,
              keyWords: parseWords(draft.keyWords),
            });
            setDraft({ ...draft, id }); setSaved(true);
          } catch (err) { setError(err instanceof Error ? err.message : "Could not save the plan."); }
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
          <button type="submit">Save plan</button>{" "}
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
      <button type="button" onClick={() => setDraft(blankPlan())}>New lesson plan</button>
      {plans === undefined ? <p>Loading…</p> : null}
      {plans && plans.length === 0 ? <p>No plans yet. Start a new one, or start from a lesson topic you have been shared.</p> : null}
      <ul>
        {(plans ?? []).map((p) => (
          <li key={p._id}>
            <b>{p.title}</b> <small>{p.subject} · {p.level} · {p.minutes} min · {p.steps.length} steps</small>{" "}
            <button type="button" onClick={() => setDraft({ id: p._id, title: p.title, subject: p.subject, level: p.level, minutes: p.minutes, objectives: p.objectives.join("\n"), steps: p.steps, exitCheck: p.exitCheck, notes: p.notes, keyWords: wordsText(p.keyWords) })}>Edit</button>{" "}
            <button type="button" onClick={() => void deletePlan({ id: p._id })}>Delete</button>{" "}
            <PlanSlides p={p} />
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
  const [answers, setAnswers] = useState<string[]>(a.questions.map(() => ""));
  const [err, setErr] = useState<string | null>(null);
  const label = a.status === "todo" ? "To do" : a.status === "submitted" ? (a.reveal === "instant" ? "Handed in, checked automatically (your tutor may still mark it)" : "Handed in, waiting for your tutor") : "Marked";
  return (
    <div style={{ border: "1px solid #ccc", margin: "12px 0", padding: 8 }}>
      <b>{a.title}</b> <small>({a.kind}{a.dueAt ? `, due ${new Date(a.dueAt).toLocaleString()}` : ""})</small> — {label}
      {a.status === "marked" || (a.score !== null && a.status !== "todo") ? <p>Score: {a.score} / {a.total}</p> : null}
      {a.feedback ? <p>Feedback: {a.feedback}</p> : null}
      <ol>
        {a.questions.map((q: any, i: number) => (
          <li key={i}>
            <p>{q.q} <small>({q.marks} {q.marks === 1 ? "mark" : "marks"})</small></p>
            {a.status === "todo" ? (
              <input value={answers[i]} onChange={(e) => setAnswers(answers.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Answer ${i + 1}`} />
            ) : (
              <p>Your answer: {q.yourAnswer || "(blank)"}{q.correct !== null ? ` · Correct answer: ${q.correct}` : ""}</p>
            )}
          </li>
        ))}
      </ol>
      {a.status === "todo" ? (
        <>
          <button type="button" onClick={async () => { setErr(null); try { await submit({ token, assignmentId: a.assignmentId, answers }); } catch (e) { setErr(e instanceof Error ? e.message : "Could not hand in."); } }}>Hand in</button>
          {err ? <p role="alert">{err}</p> : null}
        </>
      ) : null}
    </div>
  );
}

function StudentPage() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STUDENT_KEY));
  const me = useQuery(api.students.studentMe, token ? { token } : "skip");
  const signIn = useAction(api.studentAuth.studentSignIn);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  if (token && me) return <GoHome />;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        try {
          const t = await signIn({ username, password });
          localStorage.setItem(STUDENT_KEY, t);
          setToken(t);
        } catch (err) {
          setError("Could not sign in. Check your username and password. After 10 wrong tries, wait 15 minutes.");
        }
      }}
    >
      <Brand />
      <h1>Student sign in</h1>
      <p className="auth-links"><a href="/tutor/">I'm a tutor</a> · <a href="/">Back to the toolkit</a></p>
      <p className="auth-sub">Use the username and password your tutor gave you.</p>
      <label>Username <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" /></label>
      <label>Password <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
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
  return <TutorApp />;
}

