import { useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import cases from "./academy_cases.json" with { type: "json" };
import {
  academyTasks,
  type AcademyEvent,
  type AcademyProgress,
  type AcademyTask,
  taskById,
} from "./academyProgress";
import type { JudgeResult } from "./academyRuntime";
import { useAcademyPython } from "./useAcademyPython";

type RecordActivity = (event: AcademyEvent) => void;
const tracks = [...new Set(academyTasks.map(({ track }) => track))];
const shape = (task: AcademyTask) =>
  "def solve(" + task.parameters.join(", ") + "):";

export default function Academy({
  progress,
  select,
  record,
}: {
  progress: AcademyProgress;
  select: (id: string) => void;
  record: RecordActivity;
}) {
  const python = useAcademyPython();
  const task = taskById(progress.task) ?? academyTasks[0];
  const events = progress.events.filter((event) => event.task === task.id);
  const checking = python.state === "running";
  return (
    <div className="academy-practice">
      <h2>Independent Engineering Academy</h2>
      <p>
        Complete a started example, repair a bug, write a function from scratch,
        or apply it to a new problem. Choose any exercise.
      </p>
      <div className="academy-controls">
        <div>
          <label htmlFor="academy-task">Python exercise</label>
          <select
            id="academy-task"
            value={task.id}
            disabled={checking}
            onChange={(event) => select(event.target.value)}
          >
            {tracks.map((track) => (
              <optgroup key={track} label={track}>
                {academyTasks
                  .filter((item) => item.track === track)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.phase} · {item.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="academy-runtime">
          <p className="fine" role="status">
            {python.state === "loading"
              ? "Starting Python…"
              : python.state === "ready" || checking
                ? "CPython " + python.version + " · Runs in this browser"
                : python.offline
                  ? "Python saved for offline use"
                  : "Optional Python runtime · About 13 MiB"}
          </p>
          <div className="row">
            {python.state === "idle" && (
              <button onClick={python.enable}>
                {python.offline ? "Start saved Python" : "Enable Python"}
              </button>
            )}
            {python.state === "loading" && (
              <button onClick={() => python.stop("Python start cancelled.")}>
                <Square /> Cancel start
              </button>
            )}
            {python.state === "ready" && !python.offline && !python.saving && (
              <button onClick={() => void python.save()}>
                Save Python for offline use
              </button>
            )}
            {python.saving && (
              <button onClick={python.cancelSave}>
                Cancel offline download
              </button>
            )}
            {python.offline && !checking && python.state !== "loading" && (
              <button onClick={() => void python.remove()}>
                Remove offline copy
              </button>
            )}
          </div>
          {python.notice && (
            <p className="fine" role="status">
              {python.notice}
            </p>
          )}
        </div>
      </div>
      <Exercise
        key={task.id}
        task={task}
        events={events}
        record={record}
        python={python}
      />
    </div>
  );
}

function Exercise({
  task,
  events,
  record,
  python,
}: {
  task: AcademyTask;
  events: AcademyEvent[];
  record: RecordActivity;
  python: ReturnType<typeof useAcademyPython>;
}) {
  const [source, setSource] = useState(task.starter);
  const [check, setCheck] = useState<{
    result: JudgeResult;
    assisted: boolean;
  } | null>(null);
  const result = check?.result;
  const [support, setSupport] = useState<"Hint" | "Solution" | null>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const fixture = cases[task.id as keyof typeof cases];
  const assisted =
    task.phase === "Complete" ||
    events.some((event) => event.kind !== "Attempt");
  const checking = python.state === "running";
  const attempts = events.filter((event) => event.kind === "Attempt");

  function reveal(kind: "Hint" | "Solution") {
    if (!events.some((event) => event.kind === kind))
      record({ kind, task: task.id, time: Date.now() });
    setSupport(kind);
  }

  function indent() {
    const area = editor.current;
    if (!area) return;
    const { selectionStart, selectionEnd } = area;
    const before = source.slice(0, selectionStart);
    const line = before.slice(before.lastIndexOf("\n") + 1);
    const spaces = line.match(/^ */)?.[0] ?? "";
    const insertion =
      "\n" + spaces + (line.trimEnd().endsWith(":") ? "    " : "");
    const caret = selectionStart + insertion.length;
    setSource((before + insertion + source.slice(selectionEnd)).slice(0, 1600));
    setCheck(null);
    area.focus();
    requestAnimationFrame(() => area.setSelectionRange(caret, caret));
  }

  function run() {
    setCheck(null);
    python.run(task.id, source, (outcome) => {
      setCheck({ result: outcome, assisted });
      record({
        kind: "Attempt",
        task: task.id,
        time: Date.now(),
        pass:
          "outcomes" in outcome && outcome.outcomes.every((item) => item.pass),
        assisted,
      });
    });
  }

  return (
    <>
      <div className="academy-task-intro">
        <p className="fine">
          {task.track} · {task.phase}
        </p>
        <h3>{task.title}</h3>
        <p>{task.brief}</p>
        {task.phase === "Complete" && (
          <p>
            Replace <code>___</code> in the editor with the missing expression.
          </p>
        )}
      </div>
      <div className="academy-workspace">
        <section className="academy-editor">
          <label htmlFor="academy-editor">Your Python function</label>
          <p className="fine">
            Required header <code>{shape(task)}</code>
          </p>
          <textarea
            id="academy-editor"
            ref={editor}
            value={source}
            readOnly={checking}
            maxLength={1600}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(event) => {
              setSource(event.target.value);
              setCheck(null);
            }}
          />
          <div className="row">
            {checking ? (
              <button
                className="primary"
                onClick={() =>
                  python.stop("Check cancelled. The attempt was not recorded.")
                }
              >
                <Square /> Cancel checks
              </button>
            ) : (
              <button
                className="primary"
                disabled={python.state !== "ready" || !source.trim()}
                onClick={run}
              >
                <Play /> Run checks
              </button>
            )}
            <button disabled={checking} onClick={indent}>
              Insert indented line
            </button>
            <button
              disabled={checking || source === task.starter}
              onClick={() => {
                setSource(task.starter);
                setCheck(null);
              }}
            >
              Reset editor
            </button>
          </div>
          {checking && <p role="status">Running Python checks…</p>}
          {check && (
            <CheckSummary
              result={check.result}
              task={task}
              cases={fixture.cases}
              assisted={check.assisted}
            />
          )}
          <p className="fine">
            Return a value from solve. Your code stays in this editor until you
            leave the exercise.
          </p>
          <details>
            <summary>Python supported here</summary>
            <p>
              Use assignment, conditions, for loops, slices and list or
              dictionary literals. Calls support len, enumerate, and common
              string and dictionary methods including lower, split, find, rfind,
              get and items. Use ordinary assignment for updates. Imports, file
              access and network access are outside this exercise runner.
            </p>
          </details>
          <div className="row academy-help">
            <button disabled={checking} onClick={() => reveal("Hint")}>
              Show hint
            </button>
            <button disabled={checking} onClick={() => reveal("Solution")}>
              Reveal worked solution
            </button>
          </div>
          <p className="fine">
            {assisted
              ? "Assisted practice for this exercise."
              : "Opening a hint or solution marks later attempts here as assisted."}
          </p>
          {support === "Hint" && (
            <p className="academy-explanation">{task.hint}</p>
          )}
          {support === "Solution" && <pre>{task.solution}</pre>}
        </section>
        <section className="academy-cases">
          <h3>Test cases</h3>
          {fixture.cases.map((item, index) => {
            if (!item.visible) return null;
            const checked =
              result && "outcomes" in result
                ? result.outcomes[index]
                : undefined;
            return (
              <div className="academy-case" key={index}>
                <p>{item.why}</p>
                <dl>
                  <dt>Inputs</dt>
                  <dd>
                    <code>
                      {item.args.map((arg) => JSON.stringify(arg)).join(", ")}
                    </code>
                  </dd>
                  <dt>Expected</dt>
                  <dd>
                    <code>{item.display}</code>
                  </dd>
                  {checked && (
                    <>
                      <dt>{checked.pass ? "Passed" : "Check again"}</dt>
                      <dd>
                        <code>{checked.actual}</code>
                      </dd>
                    </>
                  )}
                </dl>
              </div>
            );
          })}
          <p className="fine">
            {fixture.cases.filter((item) => !item.visible).length} additional
            cases check edge conditions. Their inputs appear only in the course
            fixtures.
          </p>
          {attempts.length > 0 && (
            <p className="fine">
              {attempts.length} recorded{" "}
              {attempts.length === 1 ? "attempt" : "attempts"} on this exercise.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function CheckSummary({
  result,
  task,
  cases,
  assisted,
}: {
  result: JudgeResult;
  task: AcademyTask;
  cases: { visible: boolean; why: string }[];
  assisted: boolean;
}) {
  if ("issue" in result)
    return (
      <p className="warning" role="status">
        {result.issue}
      </p>
    );
  const passed = result.outcomes.filter((outcome) => outcome.pass).length;
  const all = passed === cases.length;
  const edge = cases.find(
    (item, index) => !item.visible && !result.outcomes[index]?.pass,
  );
  return (
    <p role="status" className={all ? "academy-check-pass" : "warning"}>
      {all
        ? "All " + cases.length + " cases passed."
        : passed + " of " + cases.length + " cases passed."}{" "}
      {all
        ? assisted
          ? "Assisted attempt recorded."
          : task.phase === "Debug"
            ? "Tested diagnosis recorded."
            : "Independent " +
              (task.phase === "Transfer" ? "transfer" : "implementation") +
              " recorded."
        : edge
          ? "One case to think about. " + edge.why
          : "Compare the returned value with the expected value and try again."}
    </p>
  );
}
