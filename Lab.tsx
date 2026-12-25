import { MeaningLab } from "./MeaningLab";
import { EntityLab } from "./EntityLab";
import { ClassifierLab } from "./ClassifierLab";
import { LanguageMathLab } from "./LanguageMathLab";
import { Detective } from "./Detective";
import { Cleaning } from "./CleaningLab";
import { Tally } from "./Tally";
import { moduleOf, modules } from "./lessons";
import { practiceFor, recording, reasoning } from "./playback";
import { Disassembly } from "./Disassembly";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Code2,
  TextCursorInput,
  ArrowDown,
  Lightbulb,
  ArrowRight,
} from "lucide-react";
import traces from "./traces.json" with { type: "json" };
import { preview, lessons, type Entry } from "./lessons";

const transferInstructions = [
  "Assign the literal name Indie to rule.",
  "Assign a three-digit rule using [0-9] and braces.",
  "Assign a raw rule for £, two digits, lowercase k and a final word boundary.",
  "Assign a raw year-first pattern with four, two and two digits separated by hyphens between word boundaries.",
  "Assign a raw rule for whole Java or Rust names, in that order.",
  "Return findall using the two local parameters in order.",
  "Assign the raw slash-date rule for two, two and four digits between word boundaries.",
];
const WorkspaceLesson = lazy(() => import("./WorkspaceLesson"));
const TransformerLab = lazy(() => import("./TransformerLab"));

type Log = (kind: Entry["kind"], pass?: boolean) => void;
const show = JSON.stringify;
function explain(i: number, line: string) {
  if (line.startsWith("text ="))
    return "Read from right to left. Quotes mark where the string starts and ends. The = sign assigns that value to a name called a variable, here text. The quotes stay out of the value.";
  if (line.startsWith("words ="))
    return "The dot selects split. Empty parentheses call it to break the string at whitespace. The equals sign stores the ordered list under words.";
  if (line.startsWith("print"))
    return (
      "Parentheses call print with the value of " +
      line.slice(6, -1) +
      ". It displays the value and ends the line. The stored values stay the same. Printing returns None."
    );
  if (line === "text.lower()")
    return "The dot selects lower. The parentheses run it. Python returns “moon”, but without assignment or print that value is discarded in this script.";
  return "Store the value on the right in result using =. " + lessons[i][3];
}
function Trace({
  i,
  log,
  example = 0,
}: {
  i: number;
  log: Log;
  example?: number;
}) {
  const { steps, lines } = recording(i, example);
  const describe = (j: number) =>
    reasoning(i, steps[j], steps[j + 1]) || explain(i, steps[j].line);
  const [n, set] = useState(0),
    [playing, play] = useState(false),
    [speed, pace] = useState(1);
  const current = steps[n],
    end = n === steps.length - 1;
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      set(n + 1);
      if (n + 2 === steps.length) {
        play(false);
        log("Guided");
      }
    }, 3000 / speed);
    return () => clearTimeout(id);
  }, [playing, n, speed]);
  function move(x: number) {
    play(false);
    set(x);
    if (x === steps.length - 1) log("Guided");
  }
  return (
    <section aria-label="Python stepper">
      <header>
        <Code2 />
        Python stepper <small>Recorded · Python 3.12</small>
      </header>
      <div className="code">
        {lines.map((line, k) => (
          <code
            className={current.number === k + 1 ? "active" : ""}
            aria-current={current.number === k + 1 ? "step" : undefined}
            key={k}
          >
            <span>{k + 1}</span>
            {line
              .split(
                /("[^"]*"|print|len|lower|upper|strip|replace|join|split|\bfor\b|\bin\b|\bif\b|sqrt|zip|log|round|append|count|findall|def|return|normalize|removesuffix|Counter|most_common|get|import|from)/g,
              )
              .map((part, j) => (
                <b
                  key={j}
                  className={
                    part.startsWith('"') ? "cyan" : j % 2 ? "purple" : ""
                  }
                >
                  {part}
                </b>
              ))}
          </code>
        ))}
      </div>
      {i >= 19 && (
        <p className="fine codeHelp">
          Each number marks one Python line, even when the text wraps.
          Indentation shows which instructions belong together.
        </p>
      )}
      <div className="controls">
        <button aria-label="Restart" onClick={() => move(0)}>
          <RotateCcw />
        </button>
        <button
          aria-label="Previous step"
          disabled={!n}
          onClick={() => move(n - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="primary"
          onClick={() => {
            if (end) set(0);
            play(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
          {playing ? "Pause" : "Play"}
        </button>
        <button
          aria-label="Next step"
          disabled={end}
          onClick={() => move(n + 1)}
        >
          <ChevronRight />
        </button>
        <select
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => pace(+e.target.value)}
        >
          {[0.5, 1, 2].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </div>
      <div className="step-state">
        <div role="status" aria-atomic="true">
          <label>
            {i >= 13
              ? "Step " +
                (n + 1) +
                " of " +
                steps.length +
                " · Line " +
                current.number
              : "After line " + (n + 1) + " of " + steps.length}
          </label>
          <p>{describe(n)}</p>
        </div>
        <label>Variables · previous → current</label>
        {Object.entries(current.values).map(([key, v]) => (
          <pre key={key}>
            {key}{" "}
            <em>
              {current.types?.[key] ??
                (Array.isArray(v)
                  ? "list"
                  : typeof v === "string"
                    ? "str"
                    : "int")}
            </em>{" "}
            {steps[n - 1]?.display?.[key] ??
              show((steps[n - 1]?.values as Record<string, unknown>)?.[key]) ??
              "unset"}{" "}
            → {current.display?.[key] ?? show(v)}
          </pre>
        ))}
        <label>Printed output</label>
        <pre>{current.output || "Nothing printed yet"}</pre>
      </div>
      <details>
        <summary>Execution history</summary>
        {steps.slice(0, n + 1).map((x, j) => (
          <p key={j}>
            {j + 1}. {x.line} — {describe(j)}
          </p>
        ))}
      </details>
    </section>
  );
}
function Experiment({ i, log }: { i: number; log: Log }) {
  const steps = traces[i].steps,
    initial = steps[0].values.text;
  const [s, set] = useState(initial),
    [a, find] = useState("dog"),
    [b, swap] = useState("bot");
  const [chars, toggle] = useState(false),
    [pos, select] = useState(-1);
  const out = preview(i, s, a, b);
  const parts = chars ? Array.from(s) : s.split(/(\s+)/u).filter(Boolean);
  return (
    <section>
      <header>
        <TextCursorInput />
        Text experiment
        <button
          onClick={() => {
            set(initial);
            find("dog");
            swap("bot");
            select(-1);
            toggle(false);
          }}
        >
          <RotateCcw /> Reset
        </button>
      </header>
      <label htmlFor="source">Source text</label>
      <textarea
        id="source"
        maxLength={240}
        value={s}
        onChange={(e) => {
          set(e.target.value);
          select(-1);
        }}
      />
      {i === 5 && (
        <div className="row">
          {[a, b].map((v, j) => (
            <label key={j}>
              {j ? "Replace with" : "Find"}
              <input
                value={v}
                maxLength={24}
                onChange={(e) => (j ? swap : find)(e.target.value)}
              />
            </label>
          ))}
        </div>
      )}
      {i === 0 && (
        <details>
          <summary>Assign my sentence to text</summary>
          <pre>text = {show(s)}</pre>
          <p>
            Quotes enclose the letters. The equals sign gives the name text to
            this value. Parentheses tell print what to display.
          </p>
          <pre>
            print(text) → {s || "(empty line)"}
            {"\n"}print("text") → text
          </pre>
          <p>
            The arrow separates the call from its output. Only the unquoted name
            looks up your sentence.
          </p>
        </details>
      )}
      <div className="flow">
        <ArrowDown />
        <code>
          {i === 5
            ? "result = text.replace(" + show(a) + ", " + show(b) + ")"
            : steps.at(-2)!.line}
        </code>
      </div>
      <label>Result · {typeof out === "number" ? "int" : "str"}</label>
      <pre className="result" key={String(out)}>
        {show(out)}
      </pre>
      <p className="fine">
        Live browser preview · Edit above to compare. The Python recording keeps
        the sample. Unicode case rules can vary by browser.
      </p>
      <div className="tip">
        <Lightbulb />
        <div>
          <strong>Try this</strong>
          <p>{lessons[i][4]}</p>
        </div>
      </div>
      <details>
        <summary>Inspect words &amp; characters</summary>
        <button
          onClick={() => {
            toggle(!chars);
            select(-1);
          }}
        >
          Show {chars ? "words" : "characters"}
        </button>
        <p>
          Choose a piece. Dots mark spaces. Words here are split at whitespace.
        </p>
        <div className="tokens">
          {parts.map((p, k) => (
            <button aria-pressed={pos === k} key={k} onClick={() => select(k)}>
              {p
                .replaceAll(" ", "·")
                .replaceAll("\n", "↵")
                .replaceAll("\t", "⇥")}
            </button>
          ))}
        </div>
        {pos >= 0 && (
          <pre>
            Piece {pos + 1} · {show(parts[pos])} →{" "}
            {show(preview(i, parts[pos], a, b))}
            {"\n"}Processed alone. Context can change the result.
          </pre>
        )}
        <button onClick={() => log("AI observation")}>
          I compared the pieces
        </button>
      </details>
      <details>
        <summary>How Python reads the value</summary>
        <p>
          str means a string. The preview shows double quotes around strings to
          reveal empty text and spaces. A backslash protects an inner quote. A
          backslash followed by n stands for a new line. print shows the actual
          contents.
        </p>
        <p>{lessons[i][3]}</p>
      </details>
    </section>
  );
}
export function Practice({
  i,
  log,
  start = 0,
}: {
  i: number;
  log: Log;
  start?: number;
}) {
  const [mode, choose] = useState(start);
  const [value, set] = useState(""),
    [message, say] = useState(""),
    [hint, help] = useState(false);
  const lesson = lessons[i],
    trace = practiceFor(i),
    name = mode === 3 ? "signal" : i >= 8 && i <= 11 ? "words" : "text";
  const fullFunction = mode > 0 && (i === 19 || i === 20);
  const Field = fullFunction ? "textarea" : "input";
  const answer = mode ? trace.answers[Number(mode === 3)] : trace.prediction;
  const task = ["Prediction", "Repair", "Implementation", "Transfer"] as const;
  const feedback =
    i >= 26 && i < 33 && mode === 3 ? transferInstructions[i - 26] : lesson[3];
  function check() {
    const pass = value === answer;
    log(hint ? "Assisted" : task[mode], pass);
    say(
      pass
        ? "Correct. " + (mode ? feedback : lesson[7])
        : mode
          ? "Try again. " +
            feedback +
            " Check the punctuation and try tracing just one item."
          : "Try again. " + lesson[7] + " Try it with one letter first.",
    );
  }
  return (
    <section className="practice">
      <header>Check your understanding</header>
      <div className="row tabs">
        {["Predict", "Repair", "Implement", "Transfer"].map((x, k) => (
          <button
            key={x}
            aria-pressed={k === mode}
            onClick={() => {
              choose(k);
              set(
                k === 1
                  ? i >= 13
                    ? lesson[6]
                    : i === 6
                      ? "text.lower()"
                      : "result = " + lesson[6]
                  : "",
              );
              say("");
              help(false);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      {i >= 13 ? (
        <>
          {mode ? (
            <>
              <p>
                {mode === 1
                  ? fullFunction
                    ? "Repair the proposed function."
                    : "Repair the proposed line."
                  : mode === 3
                    ? i >= 26
                      ? i >= 40
                        ? i >= 47
                          ? "Use the same operation with the alternate example."
                          : "Complete the classification example with the new data."
                        : i >= 33
                          ? "Complete the calculation with the new values."
                          : "Complete a new search."
                      : "A satellite receives signals. Complete its script."
                    : fullFunction
                      ? "Write the missing function."
                      : "Fill in the missing line."}{" "}
                {i >= 26 && i < 33 && mode === 3
                  ? transferInstructions[i - 26]
                  : mode === 3 && fullFunction
                    ? lesson[5]
                        .replace("clean", "decode")
                        .replace("value", "packet")
                    : lesson[5]}{" "}
                {fullFunction
                  ? "Write both lines. Start the return line with four spaces."
                  : "Enter the line without leading spaces. The blank supplies the indentation."}
              </p>
              <pre>
                {"questions" in trace && trace.questions[Number(mode === 3)]}
              </pre>
            </>
          ) : i >= 33 ? (
            <p>
              {trace.prompt} Enter the output exactly.
              {(i === 34 || i === 35) && " Put a space after each comma."}
            </p>
          ) : (
            <p>
              With <code>{show(trace.prompt)}</code> instead of the sample, what
              is the last printed line? Enter the output exactly.{" "}
              {i >= 19 && i < 26
                ? "Use the recorded rule, with no surrounding quotes."
                : "Use straight single quotes inside collections."}
            </p>
          )}
        </>
      ) : (
        <p>
          {!mode ? (
            <>
              For <code>{show(trace.prompt)}</code>, what will{" "}
              {i === 6 ? "the last print" : "print(result)"} display?{" "}
              {Array.isArray(traces[i].steps.at(-1)?.values.result)
                ? "Use square brackets, straight single quotes around each item and a space after each comma."
                : "Enter only the output, without quotes."}
            </>
          ) : (
            <>
              {" "}
              {mode === 1
                ? "Fix this line."
                : mode === 3
                  ? "A spacecraft receives a message. Write one line."
                  : "Write one line from memory."}{" "}
              {i >= 8 && i <= 11 ? "Assume a nonempty list of strings. " : ""}
              Use <code>{name}</code> to {lesson[5]} in <code>result</code>.
            </>
          )}
        </p>
      )}
      {!!mode && (
        <p className="fine">
          Fixed Python exercise · One space on each side of = and after a comma.
          Use double quotes. Only the lesson form is checked against a
          Python-tested answer. Other valid forms may differ. No code runs here.
        </p>
      )}
      <Field
        aria-label="Your answer"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(e) => {
          set(e.target.value);
          say("");
        }}
      />
      <div className="row">
        {fullFunction && (
          <button
            onClick={(event) => {
              const area = event.currentTarget
                .closest("section")
                ?.querySelector("textarea");
              area?.focus();
              set(value + "\n    ");
              say("");
            }}
          >
            New indented line
          </button>
        )}
        <button className="primary" onClick={check}>
          Check answer
        </button>
        <button onClick={() => help(true)}>Reveal example</button>
      </div>
      {hint && (
        <pre>
          {answer} — {mode ? feedback : lesson[7]}
        </pre>
      )}
      <p role="status">{message}</p>
    </section>
  );
}
export function Lab({
  i,
  log,
  go,
  openWorkspace,
}: {
  i: number;
  log: Log;
  go: (n: number) => void;
  openWorkspace: () => void;
}) {
  const [selection, selectExample] = useState({ lesson: -1, example: 0 });
  const example = selection.lesson === i ? selection.example : 0;
  useEffect(() => {
    const active = document.querySelector<HTMLElement>(".track [aria-current]");
    const track = active?.parentElement;
    if (!active || !track) return;
    function center() {
      if (active && track)
        track.scrollLeft =
          active.offsetLeft - (track.clientWidth - active.clientWidth) / 2;
    }
    center();
    const observer = new ResizeObserver(center);
    observer.observe(track);
    observer.observe(active);
    return () => observer.disconnect();
  }, [i]);
  return (
    <>
      <div className="modules">
        {modules.map((m, k) => (
          <button
            key={m.start}
            aria-pressed={moduleOf(i) === m}
            onClick={() => go(m.start)}
          >
            {String(k + 1).padStart(2, "0")} · {m.title}
          </button>
        ))}
      </div>
      <div className="track">
        {lessons.map(
          ([x], k) =>
            moduleOf(i) === moduleOf(k) && (
              <button
                key={k}
                aria-current={i === k ? "step" : undefined}
                onClick={() => go(k)}
              >
                <span>{k - moduleOf(k).start + 1}</span>
                {x}
              </button>
            ),
        )}
      </div>
      <h2>{lessons[i][1]}</h2>
      <p>{lessons[i][2]}</p>
      <div className="grid">
        {i >= 68 ? (
          <Suspense
            fallback={
              <section>
                <p>Loading the document exercise…</p>
              </section>
            }
          >
            <WorkspaceLesson key={i} i={i} open={openWorkspace} />
          </Suspense>
        ) : i >= 61 ? (
          <Suspense
            fallback={
              <section>
                <p>Loading recorded tensors…</p>
              </section>
            }
          >
            <TransformerLab
              key={i}
              i={i}
              observe={() => log("AI observation")}
            />
          </Suspense>
        ) : i >= 54 ? (
          <MeaningLab key={i} i={i} observe={() => log("AI observation")} />
        ) : i >= 47 ? (
          <EntityLab
            i={i}
            example={example}
            choose={(example) => selectExample({ lesson: i, example })}
            observe={() => log("AI observation")}
          />
        ) : i >= 40 ? (
          <ClassifierLab i={i} observe={() => log("AI observation")} />
        ) : i >= 33 ? (
          <LanguageMathLab i={i} observe={() => log("AI observation")} />
        ) : i >= 26 ? (
          <Detective
            i={i}
            openRecord={() => go(32)}
            observe={() => log("AI observation")}
          />
        ) : i >= 19 ? (
          <Cleaning i={i} observe={() => log("AI observation")} />
        ) : i >= 13 ? (
          <Tally i={i} observe={() => log("AI observation")} />
        ) : i >= 7 ? (
          <Disassembly i={i} observe={() => log("AI observation")} />
        ) : (
          <Experiment i={i} log={log} />
        )}
        <Trace key={i + "-" + example} i={i} log={log} example={example} />
      </div>
      <Practice key={i} i={i} log={log} />
      <div className="row">
        <button onClick={() => log("Self-report")}>I understand this</button>
        {i < lessons.length - 1 && (
          <button className="primary" onClick={() => go(i + 1)}>
            Next lesson <ArrowRight />
          </button>
        )}
      </div>
    </>
  );
}
