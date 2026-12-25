import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Cpu, Lightbulb } from "lucide-react";
import fixtures from "./transformer_tensors.json" with { type: "json" };
import { probabilitiesFromLogits, type Distribution } from "./transformer";
import { lessons } from "./lessons";

type Recording = (typeof fixtures.cases)[number];
const percent = (number: number) => (100 * number).toFixed(2) + "%";

export default function TransformerLab({
  i,
  observe,
}: {
  i: number;
  observe: () => void;
}) {
  const stage = i - 61;
  const defaultCase = stage <= 1 ? 0 : stage === 2 ? 2 : stage === 6 ? 3 : 4;
  const [example, choose] = useState(defaultCase);
  const current = fixtures.cases[example];
  const selectable = stage === 2 ? [2, 3] : [0, 1, 2, 3, 4, 5];
  return (
    <section className="transformer-lab">
      <header>
        <Cpu /> Model inspector
      </header>
      <p className="meaning-mode">
        Recorded pretrained BERT · 2 layers · 2 attention heads per layer
      </p>
      {stage !== 6 && (
        <>
          <label htmlFor="transformer-prompt">Recorded prompt</label>
          <select
            id="transformer-prompt"
            value={example}
            onChange={(event) => choose(Number(event.target.value))}
          >
            {selectable.map((index) => (
              <option key={index} value={index}>
                {fixtures.cases[index].title}
              </option>
            ))}
          </select>
        </>
      )}
      <div key={example}>
        {stage <= 1 && <Tokens record={current} showIds={stage === 1} />}
        {stage === 2 && (
          <Context
            record={current}
            comparison={fixtures.cases[example === 2 ? 3 : 2]}
          />
        )}
        {stage === 3 && <Attention record={current} />}
        {stage === 4 && (
          <>
            <p className="meaning-source">{current.text}</p>
            <Logits distribution={current.distribution} />
          </>
        )}
        {stage === 5 && (
          <>
            <p className="meaning-source">{current.text}</p>
            <Probabilities distribution={current.distribution} />
          </>
        )}
        {stage === 6 && <Intervention />}
      </div>
      <div className="tip">
        <Lightbulb />
        <div>
          <strong>Try this</strong>
          <p>{lessons[i][4]}</p>
        </div>
      </div>
      {stage >= 2 && (
        <button onClick={observe}>I checked the model output</button>
      )}
      <details>
        <summary>Model, dimensions and execution</summary>
        <p>
          {fixtures.provenance.id} · {fixtures.provenance.license} ·{" "}
          {fixtures.provenance.hidden} hidden coordinates ·{" "}
          {fixtures.provenance.vocab.toLocaleString("en-US")} output IDs.
        </p>
        <p className="fine">
          Revision <code>{fixtures.provenance.revision}</code>. Recorded with
          PyTorch {fixtures.provenance.libraries.torch} and Transformers{" "}
          {fixtures.provenance.libraries.transformers} on CPU. The Python
          stepper uses the lesson’s worked prompt. The browser inspects the
          recordings and runs the softmax arithmetic locally.
        </p>
      </details>
    </section>
  );
}

function Tokens({ record, showIds }: { record: Recording; showIds: boolean }) {
  const [position, select] = useState(record.focus);
  const token = record.tokens[position];
  const characters = Array.from(record.text);
  return (
    <>
      <label>Original prompt</label>
      <div className="entity-source">
        {token.span ? (
          <>
            {characters.slice(0, token.span[0]).join("")}
            <mark className="selected">
              {characters.slice(token.span[0], token.span[1]).join("")}
            </mark>
            {characters.slice(token.span[1]).join("")}
          </>
        ) : (
          record.text
        )}
      </div>
      <div className="row entity-tiles">
        {record.tokens.map(({ piece, id }, index) => (
          <button
            key={index}
            aria-pressed={index === position}
            onClick={() => select(index)}
          >
            {piece}
            <small>{showIds ? "ID " + id : "Position " + index}</small>
          </button>
        ))}
      </div>
      <div className="entity-readout" aria-live="polite">
        <strong>
          Position {position} · {token.piece}
          {showIds && " · vocabulary ID " + token.id}
        </strong>
        <p>
          {token.span ? (
            <>
              Source range {token.span[0]} to {token.span[1]}, excluding{" "}
              {token.span[1]}.
            </>
          ) : (
            "The tokenizer added this boundary marker. It has no source range."
          )}
        </p>
        {token.piece.startsWith("##") && (
          <p>
            WordPiece added the ## marker because this piece continues a word.
          </p>
        )}
        {token.piece === "[MASK]" && (
          <p>
            The model scores possible replacements at this position using both
            sides of the prompt.
          </p>
        )}
      </div>
      {showIds && (
        <pre>{JSON.stringify(record.tokens.map(({ id }) => id))}</pre>
      )}
    </>
  );
}

function Context({
  record,
  comparison,
}: {
  record: Recording;
  comparison: Recording;
}) {
  const [final, choose] = useState(true);
  const [start, page] = useState(0);
  const left = (final ? record.finalVectors : record.inputVectors)[
    record.focus
  ];
  const right = (final ? comparison.finalVectors : comparison.inputVectors)[
    comparison.focus
  ];
  const different = left.filter(
    (value, index) => value !== right[index],
  ).length;
  return (
    <>
      <p className="meaning-source">
        {record.text}
        <br />
        {comparison.text}
      </p>
      <p>
        Both use <strong>{record.tokens[record.focus].piece}</strong> at
        position {record.focus}, with ID {record.tokens[record.focus].id}.
      </p>
      <div className="row transformer-switch">
        <button aria-pressed={!final} onClick={() => choose(false)}>
          Input representation
        </button>
        <button aria-pressed={final} onClick={() => choose(true)}>
          After layer 2
        </button>
      </div>
      <p className="entity-readout">
        {different} of {left.length} coordinates differ at recorded precision.
      </p>
      <div className="controls transformer-coordinate">
        <button
          aria-label="Previous eight coordinates"
          disabled={start === 0}
          onClick={() => page(start - 8)}
        >
          <ChevronLeft />
        </button>
        <span>
          Indices {start}–{start + 7}
        </span>
        <button
          aria-label="Next eight coordinates"
          disabled={start + 8 >= left.length}
          onClick={() => page(start + 8)}
        >
          <ChevronRight />
        </button>
      </div>
      <table className="meaning-table">
        <caption>Recorded vectors for “bank”</caption>
        <thead>
          <tr>
            <th scope="col">Index</th>
            <th scope="col">{record.title}</th>
            <th scope="col">{comparison.title}</th>
          </tr>
        </thead>
        <tbody>
          {left.slice(start, start + 8).map((value, index) => (
            <tr key={start + index}>
              <th scope="row">{start + index}</th>
              <td>{value.toFixed(5)}</td>
              <td>{right[start + index].toFixed(5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fine">
        The input representation includes the token, position and segment
        information. The transformer layers update it using the surrounding
        tokens.
      </p>
    </>
  );
}

function Attention({ record }: { record: Recording }) {
  const [layer, setLayer] = useState(0);
  const [head, setHead] = useState(0);
  const [query, setQuery] = useState(record.mask);
  const [key, setKey] = useState(record.tokens.length - 1);
  const matrix = record.attention[layer][head];
  const row = matrix[query];
  const total = row.reduce((sum, value) => sum + value, 0);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const region = viewport.current;
    if (!region) return;
    function align() {
      if (!region) return;
      const cell = region.querySelector(".selected-cell");
      if (!cell) return;
      const box = cell.getBoundingClientRect();
      const bounds = region.getBoundingClientRect();
      region.scrollLeft +=
        box.left - bounds.left - (bounds.width - box.width) / 2;
    }
    align();
    const observer = new ResizeObserver(align);
    observer.observe(region);
    return () => observer.disconnect();
  }, [query, key]);
  return (
    <>
      <p className="meaning-source">{record.text}</p>
      <div className="transformer-controls">
        <label htmlFor="attention-layer">Layer</label>
        <select
          id="attention-layer"
          value={layer}
          onChange={(event) => setLayer(Number(event.target.value))}
        >
          <option value={0}>1</option>
          <option value={1}>2</option>
        </select>
        <label htmlFor="attention-head">Head</label>
        <select
          id="attention-head"
          value={head}
          onChange={(event) => setHead(Number(event.target.value))}
        >
          <option value={0}>1</option>
          <option value={1}>2</option>
        </select>
        <label htmlFor="attention-query">Query token</label>
        <select
          id="attention-query"
          value={query}
          onChange={(event) => setQuery(Number(event.target.value))}
        >
          {record.tokens.map(({ piece }, index) => (
            <option key={index} value={index}>
              {index} · {piece}
            </option>
          ))}
        </select>
        <label htmlFor="attention-key">Key token</label>
        <select
          id="attention-key"
          value={key}
          onChange={(event) => setKey(Number(event.target.value))}
        >
          {record.tokens.map(({ piece }, index) => (
            <option key={index} value={index}>
              {index} · {piece}
            </option>
          ))}
        </select>
      </div>
      <p className="entity-readout" aria-live="polite">
        Query <strong>{record.tokens[query].piece}</strong> to key{" "}
        <strong>{record.tokens[key].piece}</strong> ·{" "}
        <strong>{percent(row[key])}</strong>. Query row total · {percent(total)}
        .
      </p>
      <p className="fine">
        Rows are queries and columns are keys. Scroll across to inspect more
        keys.
      </p>
      <div
        className="attention-scroll"
        ref={viewport}
        role="region"
        aria-label="Attention matrix, scroll to see all keys"
        tabIndex={0}
      >
        <table className="attention-matrix">
          <caption>Attention weights by query and key</caption>
          <thead>
            <tr>
              <th scope="col">Query / key</th>
              {record.tokens.map(({ piece }, index) => (
                <th scope="col" key={index}>
                  {index}
                  <small>{piece}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((values, rowIndex) => (
              <tr key={rowIndex}>
                <th scope="row">
                  {rowIndex}
                  <small>{record.tokens[rowIndex].piece}</small>
                </th>
                {values.map((value, column) => (
                  <td
                    key={column}
                    className={
                      rowIndex === query && column === key
                        ? "selected-cell"
                        : rowIndex === query
                          ? "query-cell"
                          : undefined
                    }
                    style={{
                      backgroundColor:
                        "rgba(135, 105, 240, " + (0.08 + 0.52 * value) + ")",
                    }}
                  >
                    {percent(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="fine">
        Each query row distributes weight across keys. An attention weight
        describes how one head mixes values. Other heads, layers and connections
        also shape the answer.
      </p>
    </>
  );
}

function Logits({ distribution }: { distribution: Distribution }) {
  return (
    <>
      <label>Highest logits at the mask</label>
      <ol className="transformer-results">
        {distribution.top.map(({ id, token, logit }) => (
          <li key={id}>
            <code>{token}</code>
            <span>ID {id}</span>
            <strong>{logit.toFixed(3)}</strong>
          </li>
        ))}
      </ol>
      <p>
        The model gives each vocabulary ID a score at the blank. These raw
        scores are logits. Softmax converts them to probabilities in the next
        lesson.
      </p>
    </>
  );
}

function Probabilities({ distribution }: { distribution: Distribution }) {
  const [id, select] = useState(distribution.top[0].id);
  const [boost, adjust] = useState(0);
  const result = probabilitiesFromLogits(distribution, id, boost);
  return (
    <>
      <label htmlFor="logit-token">Score to change</label>
      <select
        id="logit-token"
        value={id}
        onChange={(event) => {
          select(Number(event.target.value));
          adjust(0);
        }}
      >
        {distribution.top.map(({ id: tokenId, token }) => (
          <option key={tokenId} value={tokenId}>
            {token}
          </option>
        ))}
      </select>
      <label htmlFor="logit-boost">
        Add to the chosen logit · {boost.toFixed(1)}
      </label>
      <input
        id="logit-boost"
        type="range"
        min={-2}
        max={2}
        step={0.5}
        value={boost}
        onChange={(event) => adjust(Number(event.target.value))}
      />
      <button disabled={boost === 0} onClick={() => adjust(0)}>
        Reset logit adjustment
      </button>
      <ol className="transformer-results">
        {distribution.top.map(({ id: tokenId, token }, index) => (
          <li key={tokenId}>
            <code>{token}</code>
            <span>Probability</span>
            <strong>{percent(result.visible[index])}</strong>
          </li>
        ))}
        <li>
          <strong>All other IDs</strong>
          <span>Combined</span>
          <strong>{percent(result.other)}</strong>
        </li>
      </ol>
      <p className="entity-readout" aria-live="polite">
        Probability total · <strong>{percent(result.total)}</strong>
      </p>
      <p className="fine">
        Softmax applies an exponential to each score and divides by the sum of
        all exponential scores. The browser changes one saved logit and
        recalculates the probabilities. The other IDs contribute through their
        recorded combined weight. The five displayed pieces come from the
        original ranking.
      </p>
    </>
  );
}

function Intervention() {
  const study = fixtures.intervention;
  const record = fixtures.cases[study.case];
  const [off, change] = useState(false);
  const before = record.distribution.top[0];
  const after = study.distribution.top[0];
  return (
    <>
      <p className="meaning-source">{record.text}</p>
      <button aria-pressed={off} onClick={() => change(!off)}>
        {off ? "Show original run" : "Show run with layer 1 head 1 removed"}
      </button>
      <p className="entity-readout" aria-live="polite">
        {off ? "Head removed" : "Original run"} · highest-scoring piece{" "}
        <strong>{off ? after.token : before.token}</strong> at{" "}
        {percent(off ? after.probability : before.probability)}.
      </p>
      <p>
        Probability of the original leader <code>{before.token}</code> ·{" "}
        {percent(before.probability)} with the head and{" "}
        {percent(study.baselineLeaderProbability)} after removal.
      </p>
      <p>
        Removing the head changes how the model processes this prompt. That
        intervention measures one change under fixed conditions. Attention
        weights alone cannot tell you which word caused the prediction.
      </p>
    </>
  );
}
