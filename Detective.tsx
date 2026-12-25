import { useState } from "react";
import { ScanSearch, RotateCcw, Lightbulb } from "lucide-react";
import examples from "./patterns.json" with { type: "json" };
import { lessons } from "./lessons";
import { MAX_SOURCE, MAX_PATTERN, scan, review } from "./matcher";

const alternatives = [
  ["Whole word", "\\bMars\\b"],
  ["Three digits", "[0-9]{3}"],
  ["Include £50k", "£[0-9]{2},[0-9]{3}\\b|£[0-9]{2}k\\b"],
  ["Year first", "\\b[0-9]{4}-[0-9]{2}-[0-9]{2}\\b"],
  ["Add C++", "\\bPython\\b|\\bSQL\\b|\\bC\\+\\+"],
];
function inspect(source: string, pattern: string) {
  try {
    return { ...scan(source, pattern), error: "" };
  } catch (err) {
    return { paths: [], hits: [], error: (err as Error).message };
  }
}
type Carry = { field: string; pattern: string };
export function Detective({
  i,
  observe,
  openRecord,
}: {
  i: number;
  observe: () => void;
  openRecord: () => void;
}) {
  const [carry, setCarry] = useState<Carry | null>(null);
  const [draft, edit] = useState<string | null>(null);
  return (
    <Workbench
      key={i}
      i={i}
      observe={observe}
      draft={draft}
      edit={edit}
      carry={i === 32 ? carry : null}
      reuse={(choice) => {
        setCarry(choice);
        if (choice) openRecord();
      }}
    />
  );
}
function Workbench({
  i,
  observe,
  draft,
  edit,
  carry,
  reuse,
}: {
  i: number;
  observe: () => void;
  draft: string | null;
  carry: Carry | null;
  reuse: (choice: Carry | null) => void;
  edit: (s: string | null) => void;
}) {
  const index = i - 26,
    lesson = examples[index];
  const source = draft ?? lesson.sample;
  const defaults: Record<string, string> = {};
  for (const [key, value] of Object.entries(lesson.fields))
    if (value !== undefined) defaults[key] = value;
  const [rules, setRules] = useState<Record<string, string>>(
    carry ? { ...defaults, [carry.field]: carry.pattern } : defaults,
  );
  const [field, focus] = useState(carry?.field ?? Object.keys(rules)[0]);
  const [selected, select] = useState(0);
  const [part, explain] = useState(0);
  const reports = Object.entries(rules).map(([name, pattern]) => ({
    name,
    pattern,
    ...inspect(source, pattern),
  }));
  const { hits, paths, pattern, error } = reports.find(
    (r) => r.name === field,
  )!;
  const hit = hits[selected];
  const pageSize = 10;
  const first = selected - (selected % pageSize);
  const chars = Array.from(source);
  const parts = paths.flatMap((p, k) =>
    k
      ? [
          {
            symbol: "|",
            meaning:
              "Or. Try the next alternative at the same position if the earlier one fails.",
          },
          ...p,
        ]
      : p,
  );
  function change(rule: string) {
    setRules({ ...rules, [field]: rule });
    select(0);
    explain(0);
  }
  function reset() {
    reuse(null);
    edit(null);
    setRules(defaults);
    focus(Object.keys(lesson.fields)[0]);
    select(0);
    explain(0);
  }
  return (
    <section className="detective">
      <header>
        <ScanSearch />
        Pattern inspector
        <button onClick={reset}>
          <RotateCcw />
          Reset
        </button>
      </header>
      <label htmlFor="source">Fictional or authorised text</label>
      <textarea
        id="source"
        maxLength={MAX_SOURCE}
        value={source}
        onChange={(e) => {
          edit(e.target.value);
          select(0);
        }}
      />
      {reports.length > 1 && (
        <div className="row">
          {reports.map((r) => (
            <button
              key={r.name}
              aria-pressed={field === r.name}
              onClick={() => {
                focus(r.name);
                select(0);
                explain(0);
              }}
            >
              {r.name} · {r.error ? "?" : r.hits.length}
            </button>
          ))}
        </div>
      )}
      <label htmlFor="pattern">Pattern · {field}</label>
      <input
        id="pattern"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={MAX_PATTERN}
        value={pattern}
        onChange={(e) => change(e.target.value)}
      />
      <div className="row">
        <button onClick={() => change(defaults[field])}>Sample rule</button>
        {alternatives[index] && (
          <button onClick={() => change(alternatives[index][1])}>
            {alternatives[index][0]}
          </button>
        )}
      </div>
      {index >= 2 && index <= 5 && !error && (
        <button
          onClick={() => {
            edit(source);
            reuse({ field, pattern });
          }}
        >
          Use this rule in Records
        </button>
      )}
      {carry && (
        <p className="fine">
          Copied your {carry.field} rule into this record. Reset clears the copy
          and loads the sample.
        </p>
      )}
      <details>
        <summary>Read and edit the pattern</summary>
        <p>
          Type the pattern alone, without Python quotes. Select a piece to see
          its job.
        </p>
        <div className="row">
          {parts.map((p, k) => (
            <button
              key={k}
              aria-pressed={part === k}
              onClick={() => explain(k)}
            >
              <code>{p.symbol === " " ? "space" : p.symbol}</code>
            </button>
          ))}
        </div>
        <p>{parts[part]?.meaning}</p>
        <p className="fine">
          Use letters, digits, spaces, £ € , : _ / - or escaped symbols{" "}
          <code>{"\\+ \\. \\$"}</code>. Try <code>{"[0-9]{2}"}</code> for two
          digits, <code>{"\\b"}</code> for a word edge and <code>|</code> for
          alternatives. Up to four alternatives, one to six repeats per digit
          group, 96 pattern characters and 1,200 source characters measured in
          UTF-16 units. No arbitrary expressions run.
        </p>
      </details>
      {error ? (
        <p role="alert" className="warning">
          {error}
        </p>
      ) : (
        <>
          <label>
            Source evidence · {hits.length}{" "}
            {hits.length === 1 ? "match" : "matches"}
          </label>
          <div className="evidence">
            {hits.map((m, k) => (
              <span key={m.start}>
                {chars.slice(hits[k - 1]?.end ?? 0, m.start).join("")}
                <mark className={selected === k ? "chosen" : ""}>{m.text}</mark>
              </span>
            ))}
            {chars.slice(hits.at(-1)?.end ?? 0).join("")}
          </div>
          {hits.length === 0 ? (
            <p className="fine">
              No matches. Check capitals, spaces and punctuation. Missing
              evidence stays empty.
            </p>
          ) : (
            <>
              <div key={first} className="row matches">
                {hits.slice(first, first + pageSize).map((m, k) => (
                  <button
                    key={k}
                    aria-pressed={selected === first + k}
                    onClick={() => select(first + k)}
                  >
                    {first + k + 1} · {m.text}
                  </button>
                ))}
              </div>
              {hits.length > pageSize && (
                <div className="row">
                  <button
                    disabled={first === 0}
                    onClick={() => select(first - pageSize)}
                  >
                    Previous 10
                  </button>
                  <button
                    disabled={first + pageSize >= hits.length}
                    onClick={() => select(first + pageSize)}
                  >
                    Next 10
                  </button>
                </div>
              )}
              {hit && (
                <>
                  <p className="fine">
                    Match {selected + 1} starts at {hit.start} and stops before{" "}
                    {hit.end}. Count Unicode code points from zero.
                  </p>
                  <p className="advice">{review(source, hit)}</p>
                </>
              )}
            </>
          )}
        </>
      )}
      {reports.length > 1 && (
        <>
          <label>Candidate fields · raw matches</label>
          {reports.some((r) => r.error) ? (
            <p>Correct invalid rules to rebuild the record.</p>
          ) : (
            <pre className="fields">
              {JSON.stringify(
                Object.fromEntries(
                  reports.map((r) => [r.name, r.hits.map((h) => h.text)]),
                ),
                null,
                2,
              )}
            </pre>
          )}
          <p className="fine">
            Field names describe searches. Review each hit before using it.
            Empty lists mean the pattern found nothing.
          </p>
        </>
      )}
      <div className="tip">
        <Lightbulb />
        <div>
          <strong>Try this</strong>
          <p>{lessons[i][4]}</p>
        </div>
      </div>
      <p className="fine">
        Local browser preview of a limited pattern language. Python playback
        uses the fixed example. Unicode versions can differ.
      </p>
      <button onClick={observe}>I checked the evidence</button>
    </section>
  );
}
