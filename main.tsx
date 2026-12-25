import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Compass,
  FlaskConical,
  SquareTerminal,
  Files,
  Orbit,
  Trophy,
  BookOpen,
  ChartNoAxesColumn,
  Settings,
  Menu,
  CheckCheck,
  ArrowRight,
  ChevronRight,
  X,
} from "lucide-react";
import { Lab, Practice } from "./Lab";
import { OfflineSettings } from "./OfflineSettings";
import {
  academyTasks,
  attemptLevel,
  emptyAcademy,
  levelLabels,
  type AcademyEvent,
} from "./academyProgress";
import {
  modules,
  moduleOf,
  lessons,
  parse,
  type Progress,
  type Entry,
} from "./lessons";
import "./style.css";
const DocumentWorkspace = lazy(() => import("./DocumentWorkspace"));
const Academy = lazy(() => import("./Academy"));
const names = [
  "Start Here",
  "Language Laboratory",
  "Python Workshop",
  "Document Workspace",
  "Experiment Lab",
  "Challenges",
  "Knowledge Library",
  "Learning Progress",
  "Settings",
];
const icons = [
  Compass,
  FlaskConical,
  SquareTerminal,
  Files,
  Orbit,
  Trophy,
  BookOpen,
  ChartNoAxesColumn,
  Settings,
];
const key = "babel.v2";
function read() {
  try {
    const raw = localStorage.getItem(key) ?? localStorage.getItem("babel.v1");
    if (raw) return parse(raw);
  } catch {
    return null;
  }
}
const stored = read();
const blank: Progress = {
  version: 2,
  lesson: 0,
  events: [],
  academy: emptyAcademy,
};
function Wave() {
  return (
    <svg className="wave" viewBox="0 0 420 130" aria-hidden="true">
      <defs>
        <linearGradient id="g">
          <stop stopColor="#9273ff" stopOpacity="0" />
          <stop offset=".36" stopColor="#a483ff" />
          <stop offset=".83" stopColor="#55ebff" />
          <stop offset="1" stopColor="#55ebff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 26 }, (_, i) => (
        <path
          key={i}
          fill="none"
          stroke="url(#g)"
          opacity=".58"
          d={`M0 65 Q80 ${-10 + i * 5} 155 65 T285 65 Q350 ${-43 + i * 8} 420 65`}
        />
      ))}
    </svg>
  );
}
function App() {
  const [p, update] = useState(stored ?? blank),
    [page, setPage] = useState(
      stored?.academy.resume ? 5 : stored?.events.length ? 1 : 0,
    ),
    [challenge, setChallenge] = useState<"academy" | "lessons">("academy"),
    [menu, open] = useState(false),
    [saved, save] = useState(false),
    [canSave, setCanSave] = useState(stored !== null),
    [notice, tell] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastNavButton = useRef<HTMLButtonElement>(null);
  const currentModule = moduleOf(page === 0 ? 0 : p.lesson);
  const i = p.lesson,
    events = p.events;
  useEffect(() => {
    if (!menu) return;
    closeButton.current?.focus();
    const compact = window.matchMedia("(max-width: 1180px)");
    const handleResize = () => {
      if (compact.matches) return;
      open(false);
      requestAnimationFrame(() =>
        heading.current?.focus({ preventScroll: true }),
      );
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
      }
    };
    compact.addEventListener("change", handleResize);
    document.addEventListener("keydown", escape);
    return () => {
      compact.removeEventListener("change", handleResize);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);
  const done = new Set(
    events.filter((e) => e.kind === "Guided").map((e) => e.lesson),
  ).size;
  useEffect(() => {
    try {
      if (!canSave) return;
      localStorage.setItem(key, JSON.stringify(p));
      save(true);
    } catch {
      save(false);
    }
  }, [p, canSave]);
  function closeMenu() {
    open(false);
    requestAnimationFrame(() => menuToggle.current?.focus());
  }
  function log(kind: Entry["kind"], pass = true, lesson = i) {
    update((old) => ({
      ...old,
      lesson,
      events: [...old.events, { kind, pass, time: Date.now(), lesson }],
    }));
  }
  function nav(k: number, n = i) {
    open(false);
    setPage(k);
    if (k === 5) {
      setChallenge("academy");
      setAcademyResume(true);
    } else if (k === 0 || k === 1 || k === 2) setAcademyResume(false);
    if (k === 1) log("Viewed", true, n);
    window.scrollTo(0, 0);
    if (page !== k || menu)
      requestAnimationFrame(() =>
        heading.current?.focus({ preventScroll: true }),
      );
  }
  const go = (n: number) => nav(1, n);
  function setAcademyResume(resume: boolean) {
    update((old) =>
      old.academy.resume === resume
        ? old
        : {
            ...old,
            academy: { ...old.academy, resume },
          },
    );
  }
  function selectAcademyTask(task: string) {
    update((old) => ({
      ...old,
      academy: { ...old.academy, task, resume: true },
    }));
  }
  function recordAcademy(event: AcademyEvent) {
    update((old) => ({
      ...old,
      academy: { ...old.academy, events: [...old.academy.events, event] },
    }));
  }
  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        inert={menu}
        onClick={(event) => {
          event.preventDefault();
          heading.current?.focus();
        }}
      >
        Skip to main content
      </a>
      <div className="top" role="banner" inert={menu}>
        <button
          ref={menuToggle}
          aria-label="Navigation"
          aria-controls="babel-navigation"
          aria-expanded={menu}
          onClick={() => open(true)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <b>Babel</b>
        <ChevronRight />
        {names[page]}
        <small>
          <CheckCheck />
          {page === 3 ? "Local workspace" : saved ? "Saved locally" : "Unsaved"}
        </small>
      </div>
      {menu && <div aria-hidden="true" className="shade" onClick={closeMenu} />}
      <div
        className={menu ? "sidebar open" : "sidebar"}
        role={menu ? "dialog" : "complementary"}
        aria-modal={menu || undefined}
        aria-label={menu ? "Babel navigation" : undefined}
        onKeyDown={(event) => {
          if (!menu || event.key !== "Tab") return;
          if (event.shiftKey && event.target === closeButton.current) {
            event.preventDefault();
            lastNavButton.current?.focus();
          } else if (
            !event.shiftKey &&
            event.target === lastNavButton.current
          ) {
            event.preventDefault();
            closeButton.current?.focus();
          }
        }}
      >
        <div className="brand">
          <img src={import.meta.env.BASE_URL + "mark.svg"} alt="" />
          Babel
        </div>
        <div className="academy">AI Engineering Academy</div>
        <nav id="babel-navigation" aria-label="Babel areas">
          <button ref={closeButton} className="dismiss" onClick={closeMenu}>
            Close menu
          </button>
          {names.map((x, k) => {
            const Icon = icons[k],
              planned = k === 4;
            return (
              <button
                key={k}
                ref={k === names.length - 1 ? lastNavButton : undefined}
                disabled={planned}
                aria-current={page === k ? "page" : undefined}
                onClick={() => nav(k)}
              >
                <Icon />
                {x}
                {planned && <small>Planned</small>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-progress">
          <label>Language Laboratory</label>
          <progress
            max={lessons.length}
            value={done}
            aria-label="Recordings completed"
          />
          <p>
            {done} of {lessons.length} recordings completed
          </p>
          Build 03 · Catalogue 17
        </div>
      </div>
      <main id="main-content" inert={menu}>
        <div className="hero">
          <Wave />
          <label>
            {page === 3
              ? "LOCAL DOCUMENT ANALYSIS"
              : page === 5
                ? "PYTHON PRACTICE"
                : "MODULE " +
                  String(modules.indexOf(currentModule) + 1).padStart(2, "0") +
                  " / NLP FOUNDATIONS"}
          </label>
          <h1 ref={heading} tabIndex={-1}>
            {page <= 1 ? currentModule.title : names[page]}
          </h1>
        </div>
        {page === 0 && (
          <>
            <h2>How does a computer read a sentence?</h2>
            <p>
              Natural language processing (NLP) means using computers to work
              with human language. Even counting the letters and spaces in a
              message is a useful first step.
            </p>
            <section>
              <label>Your first experiment · 10 minutes</label>
              <h2>Start with Indie</h2>
              <p>
                Give a sentence a name, then change one word and see what Python
                would store. Play the recording to see how the sample works, one
                line at a time.
              </p>
              <button className="primary" onClick={() => go(0)}>
                Open Word Laboratory <ArrowRight />
              </button>
            </section>
            <p>
              Move at your own pace. Babel remembers your last lesson and
              attempts on this device. Your sentences and typed answers stay out
              of the save file.
            </p>
          </>
        )}
        {page === 1 && (
          <Lab
            key={Math.min(i, 7)}
            i={i}
            log={log}
            go={go}
            openWorkspace={() => nav(3)}
          />
        )}
        {page === 3 && (
          <Suspense fallback={<p>Opening Document Workspace…</p>}>
            <DocumentWorkspace learn={() => go(68)} />
          </Suspense>
        )}
        {page === 5 && (
          <div
            className="row academy-tabs"
            role="group"
            aria-label="Challenge type"
          >
            <button
              aria-pressed={challenge === "academy"}
              onClick={() => {
                setChallenge("academy");
                setAcademyResume(true);
              }}
            >
              Independent exercises
            </button>
            <button
              aria-pressed={challenge === "lessons"}
              onClick={() => {
                setChallenge("lessons");
                setAcademyResume(false);
              }}
            >
              Lesson transfers
            </button>
          </div>
        )}
        {page === 5 && challenge === "academy" && (
          <Suspense fallback={<p>Opening Independent Engineering Academy…</p>}>
            <Academy
              progress={p.academy}
              select={selectAcademyTask}
              record={recordAcademy}
            />
          </Suspense>
        )}
        {(page === 2 || (page === 5 && challenge === "lessons")) && (
          <>
            <label htmlFor="lesson">Practise a lesson</label>
            <select
              id="lesson"
              value={i}
              onChange={(e) => update({ ...p, lesson: +e.target.value })}
            >
              {lessons.map(([x], k) => (
                <option value={k} key={x}>
                  {x}
                </option>
              ))}
            </select>
            <Practice
              start={page === 2 ? 2 : 3}
              key={i + "-" + page}
              i={i}
              log={log}
            />
            <button onClick={() => go(i)}>Review lesson</button>
          </>
        )}
        {page === 6 && (
          <>
            <p>
              Python is a programming language. Its built-in functions accept
              values directly. String methods are tools attached to text. Both
              follow exact rules and cannot tell what a sentence means.
            </p>
            {lessons.map((l, k) => (
              <details key={k}>
                <summary>{l[0]}</summary>
                <p>
                  {l[2]} {l[3]} {l[4]}
                </p>
                <button onClick={() => go(k)}>Explore</button>
              </details>
            ))}
          </>
        )}
        {page === 7 && (
          <>
            <p>
              Levels show the highest recorded activity. Open a skill to see
              retries. Independent Python checks, lesson practice and AI
              engineering observations have separate records.
            </p>
            <h2>Independent Python checks</h2>
            {academyTasks.map((task) => {
              const items = p.academy.events.filter(
                (event) => event.task === task.id,
              );
              const level = items.reduce(
                (highest, event) =>
                  Math.max(highest, attemptLevel(task, event)),
                0,
              );
              return (
                <details key={task.id}>
                  <summary>
                    {task.title} · {level ? level + " " : ""}
                    {levelLabels[level]}
                  </summary>
                  {items
                    .slice()
                    .reverse()
                    .map((event, index) => (
                      <p key={index}>
                        {new Date(event.time).toLocaleString()} ·{" "}
                        {event.kind === "Attempt"
                          ? (event.assisted ? "Assisted" : task.phase) +
                            (event.pass ? " · Passed" : " · Try again")
                          : event.kind + " opened"}
                      </p>
                    ))}
                  <button
                    onClick={() => {
                      nav(5);
                      selectAcademyTask(task.id);
                    }}
                  >
                    Open {task.title}
                  </button>
                </details>
              );
            })}
            <h2>Lesson practice</h2>
            {lessons.map(([x], k) => {
              const items = events.filter(
                (e) => e.lesson === k && e.kind !== "AI observation",
              );
              const level = Math.max(
                0,
                ...items
                  .filter((e) => e.pass)
                  .map(
                    (e) =>
                      ({
                        Guided: 1,
                        Prediction: 3,
                        Repair: 5,
                        Implementation: 4,
                        Transfer: 4,
                        Assisted: 1,
                        Viewed: 0,
                        "Self-report": 0,
                        "AI observation": 0,
                      })[e.kind],
                  ),
              );
              return (
                <details key={k}>
                  <summary>
                    {x} ·{" "}
                    {
                      [
                        "0 Unfamiliar",
                        "1 Recognition",
                        "2 Understanding",
                        "3 Prediction",
                        "4 Application",
                        "5 Diagnosis",
                      ][level]
                    }{" "}
                    · {items.length} records
                  </summary>
                  {items
                    .slice()
                    .reverse()
                    .map((e, j) => (
                      <p key={j}>
                        {new Date(e.time).toLocaleString()} · {e.kind} ·{" "}
                        {e.pass ? "Recorded ✓" : "Try again"}
                      </p>
                    ))}
                  <button onClick={() => go(k)}>Resume {x}</button>
                </details>
              );
            })}
            <h2>AI engineering</h2>
            <p>
              Text segmentation comparisons reported ·{" "}
              {
                events.filter(
                  (e) => e.kind === "AI observation" && e.lesson < 13,
                ).length
              }
            </p>
            <p>
              Frequency comparisons reported ·{" "}
              {
                events.filter(
                  (e) =>
                    e.kind === "AI observation" &&
                    e.lesson >= 13 &&
                    e.lesson < 19,
                ).length
              }
            </p>
            <p>
              Cleaning comparisons reported ·{" "}
              {
                events.filter(
                  (e) =>
                    e.kind === "AI observation" &&
                    e.lesson >= 19 &&
                    e.lesson < 26,
                ).length
              }
            </p>
            <p>
              Pattern evidence checks reported ·{" "}
              {
                events.filter(
                  (e) =>
                    e.kind === "AI observation" &&
                    e.lesson >= 26 &&
                    e.lesson < 33,
                ).length
              }
            </p>
            <p>
              Numerical comparisons reported ·{" "}
              {
                events.filter(
                  (e) =>
                    e.kind === "AI observation" &&
                    e.lesson >= 33 &&
                    e.lesson < 40,
                ).length
              }
            </p>
            <p>
              Classifier evidence checks reported ·{" "}
              {
                events.filter(
                  (e) =>
                    e.kind === "AI observation" &&
                    e.lesson >= 40 &&
                    e.lesson < 47,
                ).length
              }
            </p>
            <p>
              Entity and syntax checks reported ·{" "}
              {
                events.filter(
                  (e) =>
                    e.kind === "AI observation" &&
                    e.lesson >= 47 &&
                    e.lesson < 54,
                ).length
              }
            </p>
            <p>
              Similarity comparisons reported ·{" "}
              {
                events.filter(
                  (e) =>
                    e.kind === "AI observation" &&
                    e.lesson >= 54 &&
                    e.lesson < 61,
                ).length
              }
            </p>
            <p>
              Transformer output checks reported ·{" "}
              {
                events.filter(
                  (e) =>
                    e.kind === "AI observation" &&
                    e.lesson >= 61 &&
                    e.lesson < 68,
                ).length
              }
            </p>
            <button onClick={() => nav(8)}>Manage backup</button>
          </>
        )}
        {page === 8 && (
          <>
            <p>
              Progress stays in this browser. Clearing site data removes it.
              Export a copy before switching devices. Import replaces the
              current history.
            </p>
            <a
              download="babel-progress.json"
              href={
                "data:application/json;charset=utf-8," +
                encodeURIComponent(JSON.stringify(p))
              }
            >
              Export progress
            </a>
            <label>
              Import progress (v1 or v2 JSON)
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  e.target.value = "";
                  try {
                    const next = parse(await file.text());
                    if (confirm("Replace current progress?")) {
                      tell("Imported backup");
                      setCanSave(true);
                      update(next);
                    }
                  } catch {
                    tell("Invalid backup. Progress unchanged.");
                  }
                }}
              />
            </label>
            <p role="status">{notice}</p>
            <p>
              The Document Workspace has a separate JSON export for saved
              documents. Use your device’s reduced motion preference to disable
              transitions.
            </p>
            <OfflineSettings />
            {import.meta.env.PROD && (
              <details>
                <summary>Software licences</summary>
                <ul>
                  <li>
                    <a href={import.meta.env.BASE_URL + "licenses/Babel.txt"}>
                      Babel
                    </a>
                  </li>
                  <li>
                    <a href={import.meta.env.BASE_URL + "licenses/frontend.md"}>
                      Bundled browser libraries
                    </a>
                  </li>
                  <li>
                    <a href={import.meta.env.BASE_URL + "licenses/Pyodide.txt"}>
                      Pyodide
                    </a>
                  </li>
                  <li>
                    <a href={import.meta.env.BASE_URL + "licenses/CPython.txt"}>
                      CPython
                    </a>
                  </li>
                </ul>
              </details>
            )}
          </>
        )}
        {!saved && (
          <p>Saving unavailable. Export progress in Settings before leaving.</p>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
