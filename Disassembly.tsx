import { useState } from "react";
import { Layers, RotateCcw, Lightbulb } from "lucide-react";
import { lessons } from "./lessons";
import traces from "./traces.json" with { type: "json" };
import { pieces, disassemble } from "./pieces";
export function Disassembly({
  i,
  observe,
}: {
  i: number;
  observe: () => void;
}) {
  const initial = traces[i].steps[0].values.text;
  const [s, edit] = useState(initial),
    [position, select] = useState(0),
    [sep, change] = useState("-");
  const { tokens, kept, result } = disassemble(i, s, sep);
  const active =
    tokens.find((t) => t.start <= position && t.end > position) ?? tokens[0];
  const chars = Array.from(s);
  const operation =
    i === 11
      ? "result = " + JSON.stringify(sep) + ".join(words)"
      : traces[i].steps.at(-2)!.line;
  const destination = kept.indexOf(active);
  const offset = Array.from(
    kept
      .slice(0, destination)
      .map((t) => t.text + sep)
      .join(""),
  ).length;
  return (
    <section>
      <header>
        <Layers />
        Token inspector
        <button
          onClick={() => {
            edit(initial);
            select(0);
            change("-");
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </header>
      <label htmlFor="source">Source text</label>
      <textarea
        id="source"
        maxLength={240}
        value={s}
        onChange={(e) => {
          edit(e.target.value);
          select(0);
        }}
      />
      <label>
        1 · {i === 12 ? "Separate ! and split" : "Split at whitespace"}
      </label>
      <div className="tiles">
        {tokens.map((t, k) => (
          <button
            key={t.start}
            onClick={() => select(t.start)}
            aria-pressed={t === active}
          >
            <span>{t.text}</span>
            {i >= 8 && (
              <small>
                index {k}
                {i >= 9 ? " / " + (k - tokens.length) : ""}
              </small>
            )}
          </button>
        ))}
        {!tokens.length && "[] · No pieces"}
      </div>
      {active && (
        <>
          <p className="origin">
            {chars.slice(0, active.start)}
            <mark>{active.text}</mark>
            {chars.slice(active.end)}
          </p>
          <p className="fine">
            Select a tile to trace it. Source positions {active.start} to{" "}
            {active.end} count Unicode code points from zero and exclude the
            end.
          </p>
        </>
      )}
      {i === 11 && (
        <label>
          Separator
          <input
            maxLength={10}
            value={sep}
            onChange={(e) => change(e.target.value)}
          />
        </label>
      )}
      <label>2 · {lessons[i][0]} · Live browser preview</label>
      <code>{operation}</code>
      <pre className="result">
        {result === undefined
          ? "IndexError · No item exists here. Add a word to try again."
          : JSON.stringify(result)}
      </pre>
      {active && (
        <p className="fine">
          {destination < 0
            ? "The selection leaves this piece out."
            : i === 11
              ? "This piece starts at position " +
                offset +
                " in the joined string."
              : Array.isArray(result)
                ? "Selected piece → list position " +
                  destination +
                  " (counting from zero)."
                : "The selected piece becomes the result string."}
        </p>
      )}
      {i === 12 && (
        <>
          <label>Whitespace only</label>
          <pre>{JSON.stringify(pieces(s).map((t) => t.text))}</pre>
          <label>English word boundaries</label>
          {typeof Intl.Segmenter === "function" ? (
            <pre>
              {JSON.stringify(
                Array.from(
                  new Intl.Segmenter("en", { granularity: "word" }).segment(s),
                  (x) => x.segment,
                ).filter((x) => pieces(x).length),
              )}
            </pre>
          ) : (
            <p>
              This browser lacks Intl.Segmenter. For “Go!” English word
              boundaries separate “Go” and “!”.
            </p>
          )}
          <p className="fine">
            Intl.Segmenter uses language rules built into your browser. We hide
            whitespace and keep punctuation. This can help count words
            separately from symbols. It can split a technology name like C++ and
            can vary by browser.
          </p>
          <button onClick={observe}>I compared the token rules</button>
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
        The recording keeps the original sample. This preview shows lists with
        double quotes. Python usually prints these strings with single quotes.
      </p>
    </section>
  );
}
