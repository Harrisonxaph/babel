import { useState } from "react";
import { ChartNoAxesColumn, RotateCcw, Lightbulb } from "lucide-react";
import { pieces } from "./pieces";
import { lessons } from "./lessons";
import recordings from "./intelligence.json" with { type: "json" };

export function tally(source: string, lower: boolean, limit: number) {
  const words = pieces(source).map((t) =>
    lower ? t.text.toLowerCase() : t.text,
  );
  const counts = new Map<string, number>();
  for (const word of words.slice(0, limit))
    counts.set(word, (counts.get(word) ?? 0) + 1);
  const rows = Array.from(counts);
  return { words, rows, ranked: [...rows].sort((a, b) => b[1] - a[1]) };
}
export function Tally({ i, observe }: { i: number; observe: () => void }) {
  const initial = recordings[0].steps[0].values.text;
  const [source, edit] = useState(initial),
    [lower, toggle] = useState(false),
    [cursor, move] = useState(3);
  const { words, rows, ranked } = tally(source, i > 13 && lower, cursor);
  const n = Math.min(words.length, cursor);
  const current = words[n - 1];
  const go = rows.find(([key]) => key === "go")?.[1] ?? 0;
  const displayed: [string, number][] =
    i === 15 ? [["go", go]] : i === 18 ? ranked : rows;
  const output = words.slice(0, n).filter((w) => i === 13 || w === "go");
  return (
    <section>
      <header>
        <ChartNoAxesColumn />
        Command reader
        <button
          onClick={() => {
            edit(initial);
            toggle(false);
            move(3);
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </header>
      <label htmlFor="source">Robot commands</label>
      <textarea
        id="source"
        maxLength={240}
        value={source}
        onChange={(e) => {
          edit(e.target.value);
          move(240);
        }}
      />
      {i > 13 && (
        <div className="row">
          {["Exact case", "Lowercase first"].map((x, k) => (
            <button
              key={x}
              aria-pressed={lower === !!k}
              onClick={() => toggle(!!k)}
            >
              {x}
            </button>
          ))}
        </div>
      )}
      <label>
        Read through word {n} of {words.length}
      </label>
      <div className="tiles">
        {words.map((w, k) => (
          <button
            key={k}
            className={k >= n ? "pending" : ""}
            aria-pressed={k === n - 1}
            onClick={() => move(k + 1)}
          >
            <span>{w}</span>
            <small>{k + 1}</small>
          </button>
        ))}
      </div>
      <div className="row advance">
        <button disabled={!n} onClick={() => move(0)}>
          Start over
        </button>
        <button disabled={n === words.length} onClick={() => move(n + 1)}>
          Next word
        </button>
        <button
          disabled={n === words.length}
          onClick={() => move(words.length)}
        >
          Read all
        </button>
      </div>
      <p className="fine">
        {!words.length ? (
          "No commands. The loop would run zero times."
        ) : !n ? (
          "Ready for the first item."
        ) : (
          <>
            Current word <code>{JSON.stringify(current)}</code>.{" "}
            {i === 14 || i === 15
              ? current === "go"
                ? "Match. Run the indented line."
                : "No match. Skip the indented line."
              : i === 13
                ? "Print it, then return to the loop."
                : "Occurrences so far · " +
                  rows.find(([k]) => k === current)?.[1]}
          </>
        )}
      </p>
      <label>
        {i < 15
          ? "Printed lines"
          : i === 18
            ? "Most frequent first"
            : "Frequency so far"}{" "}
        · live preview
      </label>
      {i < 15 ? (
        <pre className="result">
          {output.join("\n") || "Nothing printed yet"}
        </pre>
      ) : (
        <div className="bars">
          {displayed.map(([key, count]) => (
            <div key={key}>
              <span>{key}</span>
              <meter
                aria-label={key}
                min={0}
                max={Math.max(1, n)}
                value={count}
              />
              <strong>{count}</strong>
            </div>
          ))}
          {!displayed.length && "No entries yet"}
        </div>
      )}
      {i === 17 && <pre>Count for "go" → {go}</pre>}
      <p className="fine">
        Choose a tile to process through that position.{" "}
        {i >= 15 && "Bars show each count out of all words read. "}
        {i >= 17 && "Counter processes the selected portion in one call. "}This
        browser preview is separate from the fixed Python recording.
      </p>
      <div className="tip">
        <Lightbulb />
        <div>
          <strong>Try this</strong>
          <p>{lessons[i][4]}</p>
        </div>
      </div>
      {i >= 16 && <button onClick={observe}>I compared the word counts</button>}
    </section>
  );
}
