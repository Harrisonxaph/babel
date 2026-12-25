import { useState } from "react";
import { ArrowRight, ScanSearch } from "lucide-react";
import data from "./entity_fixtures.json" with { type: "json" };
import {
  describeLabel,
  reviewEntities,
  sourceParts,
  type Span,
  type Token,
} from "./entities";
import { lessons } from "./lessons";
import { pieces } from "./pieces";

export function EntityLab({
  i,
  example,
  choose,
  observe,
}: {
  i: number;
  example: number;
  choose: (example: number) => void;
  observe: () => void;
}) {
  const stage = i - 47;
  const examples = data.lessons[stage].examples;
  const sample = examples[example];
  return (
    <section className="entity-lab">
      <header>
        <ScanSearch /> Linguistic annotations
      </header>
      <p className="mode-label">
        Recorded spaCy · {data.provenance.model} {data.provenance.version}
      </p>
      <label htmlFor="entity-example">Recorded sentence</label>
      <select
        id="entity-example"
        value={example}
        onChange={(event) => choose(Number(event.target.value))}
      >
        {examples.map(({ title }, position) => (
          <option key={title} value={position}>
            {title}
          </option>
        ))}
      </select>
      <div key={i + "-" + example}>
        {stage < 3 ? (
          <Tokens
            text={sample.text}
            tokens={sample.tokens}
            focus={sample.focus}
            stage={stage}
          />
        ) : stage < 6 ? (
          <Entities
            text={sample.text}
            entities={sample.entities}
            focus={sample.focus}
            spanLesson={stage === 4}
          />
        ) : (
          <Review
            text={sample.text}
            entities={sample.entities}
            expected={sample.expected}
          />
        )}
        <p className="fine entity-context">{sample.context}</p>
        {stage === 0 && <LiteralComparison text={sample.text} />}
      </div>
      <div className="tip">
        <div>
          <strong>Try this</strong>
          <p>{lessons[i][4]}</p>
        </div>
      </div>
      {stage >= 1 && (
        <button onClick={observe}>I checked the annotations</button>
      )}
      <details className="entity-details">
        <summary>Model and execution</summary>
        <p>
          spaCy {data.provenance.spacy} · English pipeline{" "}
          {data.provenance.model} {data.provenance.version} ·{" "}
          {data.provenance.license} licence.
        </p>
        <p>
          The source, token offsets and predictions were recorded locally with
          Python. Choosing a sentence also changes the Python stepper. The
          interactive labels and review use the recorded data.
        </p>
        <p className="fine">
          Pipeline components · {data.provenance.components.join(", ")}.
        </p>
      </details>
    </section>
  );
}

function MarkedSource<T extends Pick<Span, "start" | "end">>({
  text,
  spans,
  selected,
}: {
  text: string;
  spans: T[];
  selected: number;
}) {
  const { parts, tail } = sourceParts(text, spans);
  return (
    <div className="entity-source">
      {parts.map(({ before, match, index }) => (
        <span key={index}>
          {before}
          <mark className={index === selected ? "selected" : undefined}>
            {match}
          </mark>
        </span>
      ))}
      {tail}
    </div>
  );
}

function Tokens({
  text,
  tokens,
  focus,
  stage,
}: {
  text: string;
  tokens: Token[];
  focus: number;
  stage: number;
}) {
  const [selected, select] = useState(focus);
  const token = tokens[selected];
  const head = tokens[token.head];
  const children = tokens.flatMap((item, index) =>
    item.head === selected && index !== selected ? [{ item, index }] : [],
  );
  return (
    <>
      <label>Source evidence</label>
      <MarkedSource text={text} spans={[token]} selected={0} />
      <div className="row entity-tiles">
        {tokens.map((item, index) => (
          <button
            key={index}
            aria-pressed={index === selected}
            onClick={() => select(index)}
          >
            {item.text}
            <small>{index}</small>
          </button>
        ))}
      </div>
      <div className="entity-readout" aria-live="polite">
        <strong>
          Token {selected} · {token.text}
        </strong>
        <p>
          Source starts at {token.start} and stops before {token.end}.
        </p>
        {stage >= 1 && (
          <p>
            Part of speech · <strong>{describeLabel(token.pos, "pos")}</strong>{" "}
            <code>{token.pos}</code>
          </p>
        )}
        {stage === 2 &&
          (token.head === selected ? (
            <p>
              <strong>Root</strong> · This token anchors spaCy’s sentence
              analysis. The root’s head points back to itself.
            </p>
          ) : (
            <div className="dependency">
              <div>
                <small>Selected token</small>
                <strong>{token.text}</strong>
              </div>
              <ArrowRight aria-hidden="true" />
              <button onClick={() => select(token.head)}>
                <small>Head</small>
                <strong>{head.text}</strong>
              </button>
            </div>
          ))}
        {stage === 2 && token.head !== selected && (
          <p>
            Relation · {describeLabel(token.dep, "dep")}{" "}
            <code>{token.dep}</code>
          </p>
        )}
        {stage === 2 && children.length > 0 && (
          <>
            <label>Tokens attached here</label>
            <div className="row">
              {children.map(({ item, index }) => (
                <button key={index} onClick={() => select(index)}>
                  {item.text} · {item.dep}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Entities({
  text,
  entities,
  focus,
  spanLesson,
}: {
  text: string;
  entities: Span[];
  focus: number;
  spanLesson: boolean;
}) {
  const [selected, select] = useState(focus);
  const span = entities[selected];
  return (
    <>
      <label>Model evidence · {entities.length} predicted spans</label>
      <MarkedSource text={text} spans={entities} selected={selected} />
      <div className="row entity-tiles">
        {entities.map((item, index) => (
          <button
            key={item.start}
            aria-pressed={selected === index}
            onClick={() => select(index)}
          >
            {item.text}
            <small>{item.label}</small>
          </button>
        ))}
      </div>
      {span ? (
        <div className="entity-readout" aria-live="polite">
          <strong>
            {span.text} · {describeLabel(span.label, "entity")}{" "}
            <code>{span.label}</code>
          </strong>
          <p>
            Code point positions {span.start} to {span.end}, excluding{" "}
            {span.end}.
          </p>
          {spanLesson && (
            <pre>
              text[{span.start}:{span.end}] → {JSON.stringify(span.text)}
            </pre>
          )}
        </div>
      ) : (
        <p>The model returned an empty entity list for this sentence.</p>
      )}
    </>
  );
}

function Review({
  text,
  entities,
  expected,
}: {
  text: string;
  entities: Span[];
  expected: Span[];
}) {
  const [revealed, reveal] = useState(false);
  const [index, select] = useState(0);
  const findings = reviewEntities(entities, expected);
  const finding = revealed ? findings[index] : undefined;
  return (
    <>
      <label>Model evidence · {entities.length} predicted spans</label>
      <MarkedSource
        text={text}
        spans={entities}
        selected={finding?.model ? entities.indexOf(finding.model) : -1}
      />
      <p className="fine">
        {entities.map((span) => span.text + " · " + span.label).join(" / ") ||
          "No predicted entities"}
      </p>
      <button aria-pressed={revealed} onClick={() => reveal(!revealed)}>
        {revealed ? "Hide reference" : "Compare with reference"}
      </button>
      {revealed && (
        <>
          <label>Authored reference · {expected.length} spans</label>
          <MarkedSource
            text={text}
            spans={expected}
            selected={
              finding?.reference ? expected.indexOf(finding.reference) : -1
            }
          />
          <div className="entity-findings">
            {findings.map(({ model, reference, status }, position) => (
              <button
                key={position}
                aria-pressed={position === index}
                onClick={() => select(position)}
              >
                <strong>{status}</strong>
                <span>
                  Model · {model ? model.text + " · " + model.label : "No span"}
                </span>
                <span>
                  Reference ·{" "}
                  {reference
                    ? reference.text + " · " + reference.label
                    : "No span"}
                </span>
              </button>
            ))}
          </div>
          <p className="fine">
            The review pairs equal boundaries first, then overlapping spans.
            Look at the selected source words to decide what changed.
          </p>
        </>
      )}
    </>
  );
}

function LiteralComparison({ text }: { text: string }) {
  const [draft, edit] = useState(text);
  return (
    <details className="entity-details">
      <summary>Try an editable whitespace split</summary>
      <p>
        This browser comparison splits at whitespace. It uses your text for the
        pieces below. The recorded spaCy sentence and stepper stay above.
      </p>
      <label htmlFor="entity-draft">Your comparison text</label>
      <textarea
        id="entity-draft"
        maxLength={160}
        value={draft}
        onChange={(event) => edit(event.target.value)}
      />
      <pre>{JSON.stringify(pieces(draft).map(({ text: piece }) => piece))}</pre>
    </details>
  );
}
