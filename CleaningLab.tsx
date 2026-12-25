import { useState } from "react";
import { RotateCcw, Lightbulb, SlidersHorizontal } from "lucide-react";
import { labels, processText, clean } from "./cleaning";
import examples from "./cleaning.json" with { type: "json" };
import { lessons } from "./lessons";
import { pieces } from "./pieces";

function points(s: string) {
  return (
    Array.from(
      s,
      (c) =>
        "U+" + c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0"),
    ).join(" ") || "Empty"
  );
}
export function Cleaning({ i, observe }: { i: number; observe: () => void }) {
  const index = i - 19;
  const [custom, edit] = useState<string | null>(null);
  return (
    <LabRules
      key={i}
      i={i}
      observe={observe}
      source={custom ?? examples[index].sample}
      edit={edit}
    />
  );
}
function LabRules({
  i,
  observe,
  source,
  edit,
}: {
  i: number;
  observe: () => void;
  source: string;
  edit: (v: string | null) => void;
}) {
  const index = i - 19;
  const [extra, setExtra] = useState<number[]>([]),
    [skip, disable] = useState(false);
  const [negation, drop] = useState(false),
    [separator, choose] = useState("_");
  const rules = skip ? extra : [...extra, index];
  const steps = processText(source, rules, negation, separator);
  const output = steps.at(-1)?.value ?? source;
  function toggle(k: number) {
    if (k === index) disable(!skip);
    else
      setExtra(
        extra.includes(k) ? extra.filter((x) => x !== k) : [...extra, k],
      );
  }
  function reset() {
    edit(null);
    setExtra([]);
    disable(false);
    drop(false);
    choose("_");
  }
  const lost = steps.some(
    (s) =>
      s.index === 4 &&
      negation &&
      pieces(s.before).some((t) => t.text === "not"),
  );
  return (
    <section>
      <header>
        <SlidersHorizontal />
        Cleaning rules
        <button onClick={reset}>
          <RotateCcw />
          Reset
        </button>
      </header>
      <label htmlFor="source">Original text</label>
      <textarea
        id="source"
        value={source}
        maxLength={240}
        onChange={(e) => edit(e.target.value)}
      />
      <button aria-pressed={!skip} onClick={() => toggle(index)}>
        {labels[index]} · {skip ? "Off" : "On"}
      </button>
      <details className="rules">
        <summary>Combine rules ({rules.length} active)</summary>
        <p className="fine">
          Run from top to bottom. Each rule uses the previous result. Changing
          lessons starts with one rule. Edited text stays until reset or leaving
          this module.
        </p>
        {labels.map((title, k) => (
          <button
            key={k}
            aria-pressed={rules.includes(k)}
            onClick={() => toggle(k)}
          >
            {k + 1}. {title} · {rules.includes(k) ? "On" : "Off"}
          </button>
        ))}
      </details>
      {rules.includes(1) && (
        <label>
          Separator
          <select value={separator} onChange={(e) => choose(e.target.value)}>
            {["_", "-", "/"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      )}
      {rules.includes(4) && (
        <>
          <p className="fine">Skip exact lowercase words “the” and “is”.</p>
          <button aria-pressed={negation} onClick={() => drop(!negation)}>
            Also remove “not” · {negation ? "On" : "Off"}
          </button>
        </>
      )}
      <label>Result · live browser preview</label>
      <pre className="result" aria-live="polite">
        {JSON.stringify(output)}
      </pre>
      {lost && (
        <p className="warning" role="status">
          Negation removed. Check the original before trusting this message. Its
          meaning may have reversed.
        </p>
      )}
      <p className="fine">
        {output === source
          ? "Unchanged"
          : Array.from(source).length +
            " → " +
            Array.from(output).length +
            " code points"}{" "}
        · {steps.length} active {steps.length === 1 ? "rule" : "rules"}
      </p>
      {steps.map((s) => (
        <div key={s.index} className="change">
          <strong>{s.label}</strong>
          <pre>
            {JSON.stringify(s.before)} → {JSON.stringify(s.value)}
          </pre>
          {s.index === 2 && (
            <pre>
              {points(s.before)}
              {"\n"}→ {points(s.value)}
            </pre>
          )}
          {s.index === 3 && s.before.includes("+") && (
            <p>Removing + can turn C++ into C.</p>
          )}
          {s.index >= 4 && (
            <p className="fine">
              Splitting and joining also collapses gaps between words.
            </p>
          )}
        </div>
      ))}
      {index >= 5 && (
        <details>
          <summary>Compare endings and base forms</summary>
          <p>Both start from the original, using exact lowercase matches.</p>
          <pre>
            Suffix rule → {clean(source, 5)}
            {"\n"}Lookup → {clean(source, 6)}
          </pre>
          <p>
            Lookup table · dogs → dog, mice → mouse, went → go, running → run.
          </p>
        </details>
      )}
      <div className="row">
        <button
          onClick={() => {
            setExtra([]);
            disable(true);
            drop(false);
          }}
        >
          Restore original
        </button>
        {i >= 21 && <button onClick={observe}>I checked what changed</button>}
      </div>
      <div className="tip">
        <Lightbulb />
        <div>
          <strong>Try this</strong>
          <p>{lessons[i][4]}</p>
        </div>
      </div>
      <p className="fine">
        The recording follows one fixed Python example. The browser uses
        equivalent rules for these samples. Unicode versions can differ.
      </p>
    </section>
  );
}
