import { useState } from "react";
import { Calculator, ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import data from "./meaning_fixtures.json" with { type: "json" };
import { lessons } from "./lessons";
import { compareVectors } from "./languageMath";
import {
  lexicalWords,
  lexicalScore,
  rankCandidates,
  type ScoreKind,
} from "./meaning";

const score = (value: number | null) =>
  value === null ? "Undefined" : value.toFixed(3);

export function MeaningLab({ i, observe }: { i: number; observe: () => void }) {
  const stage = i - 54;
  const [caseIndex, choose] = useState(stage === 5 ? 1 : stage === 6 ? 2 : 0);
  const [candidateIndex, selectCandidate] = useState(0);
  const [coordinate, selectCoordinate] = useState(0);
  const [mode, setMode] = useState<ScoreKind>("semantic");
  const [draft, edit] = useState<string | null>(null);
  const scenario = data.cases[caseIndex];
  const candidate = scenario.candidates[candidateIndex];
  const { dot, lengths, cosine, products } = compareVectors(
    scenario.vector,
    candidate.vector,
  );
  const lexical = lexicalScore(scenario.query, candidate.text);
  const scores = rankCandidates(
    scenario.query,
    scenario.vector,
    scenario.candidates,
    mode,
  );
  const pageStart = coordinate - (coordinate % 6);
  const limit = scenario.vector.length;

  return (
    <section className="meaning-lab">
      <header>
        <Calculator /> Sentence similarity
      </header>
      <p className="meaning-mode">
        Recorded vectors · {data.provenance.id.split("/")[1]} · local similarity
        calculations
      </p>
      <label htmlFor="meaning-case">Recorded comparison</label>
      <select
        id="meaning-case"
        value={caseIndex}
        onChange={(event) => {
          choose(Number(event.target.value));
          selectCandidate(0);
          selectCoordinate(0);
          edit(null);
        }}
      >
        {data.cases.map((entry, index) => (
          <option key={entry.id} value={index}>
            {entry.title}
          </option>
        ))}
      </select>
      <label>Query sentence</label>
      <p className="meaning-source">{scenario.query}</p>
      {stage < 4 && (
        <>
          <label htmlFor="meaning-candidate">Candidate sentence</label>
          <select
            id="meaning-candidate"
            value={candidateIndex}
            onChange={(event) => selectCandidate(Number(event.target.value))}
          >
            {scenario.candidates.map((entry, index) => (
              <option key={entry.title} value={index}>
                {entry.title}
              </option>
            ))}
          </select>
          <p className="meaning-source">{candidate.text}</p>
        </>
      )}
      {stage <= 1 && (
        <>
          <label>Embedding dimensions · {limit}</label>
          <p className="fine">
            Each sentence has {limit} numbers in the same order. A single
            coordinate has no assigned word or topic. These values are rounded
            for reading.
          </p>
          {stage === 1 && (
            <div className="controls meaning-coordinates">
              <button
                aria-label="Previous six coordinates"
                disabled={pageStart === 0}
                onClick={() => selectCoordinate(pageStart - 6)}
              >
                <ChevronLeft />
              </button>
              <span>
                Indices {pageStart}–{pageStart + 5}
              </span>
              <button
                aria-label="Next six coordinates"
                disabled={pageStart + 6 >= limit}
                onClick={() => selectCoordinate(pageStart + 6)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
          <table className="meaning-table">
            <caption>
              {stage === 0
                ? "First six coordinates"
                : "Choose a coordinate to inspect the product"}
            </caption>
            <thead>
              <tr>
                <th scope="col">Index</th>
                <th scope="col">Query</th>
                <th scope="col">Candidate</th>
              </tr>
            </thead>
            <tbody>
              {scenario.vector
                .slice(pageStart, pageStart + 6)
                .map((value, position) => {
                  const index = pageStart + position;
                  return (
                    <tr
                      key={index}
                      className={
                        index === coordinate && stage === 1
                          ? "focused"
                          : undefined
                      }
                    >
                      <th scope="row">
                        {stage === 1 ? (
                          <button
                            aria-pressed={coordinate === index}
                            onClick={() => selectCoordinate(index)}
                          >
                            {index}
                          </button>
                        ) : (
                          index
                        )}
                      </th>
                      <td>{value.toFixed(4)}</td>
                      <td>{candidate.vector[index].toFixed(4)}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
          {stage === 1 && (
            <p className="meaning-equation">
              Index {coordinate} · {scenario.vector[coordinate].toFixed(4)} ×{" "}
              {candidate.vector[coordinate].toFixed(4)} ≈{" "}
              {products[coordinate].toFixed(6)}
            </p>
          )}
        </>
      )}
      {stage === 2 && (
        <>
          <label>Cosine similarity</label>
          <p className="meaning-equation">
            <strong>{score(cosine)}</strong> · {score(dot)} ÷ (
            {score(lengths[0])} × {score(lengths[1])})
          </p>
          <p>
            The numerator adds all {limit} coordinate products. Both lengths are
            close to one because the encoder normalised the vectors. The
            calculation uses the stored precision.
          </p>
        </>
      )}
      {stage === 3 && (
        <>
          <Score label="Word-count cosine" value={lexical.cosine} />
          <Score label="Embedding cosine" value={cosine} />
          <div className="row meaning-shared">
            <strong>Shared words</strong>
            {lexical.terms
              .filter((_, index) => lexical.rows.every((row) => row[index] > 0))
              .join(", ") || "None"}
          </div>
          <p className="fine">
            The word-count comparison uses lowercase ASCII words. Embeddings use
            the pinned model’s own tokenizer and learned representation.
          </p>
        </>
      )}
      {(stage === 4 || stage === 5) && (
        <>
          {stage === 4 && (
            <div className="row meaning-sort">
              <button
                aria-pressed={mode === "semantic"}
                onClick={() => setMode("semantic")}
              >
                Rank by embeddings
              </button>
              <button
                aria-pressed={mode === "lexical"}
                onClick={() => setMode("lexical")}
              >
                Rank by word counts
              </button>
            </div>
          )}
          <ol
            className="meaning-ranking"
            aria-label={
              stage === 4 ? "Candidate ranking" : "Ranked model comparison"
            }
          >
            {(stage === 4
              ? scores
              : rankCandidates(
                  scenario.query,
                  scenario.vector,
                  scenario.candidates,
                  "semantic",
                )
            ).map((entry) => (
              <li key={entry.index}>
                <strong>{entry.candidate.title}</strong>
                <p>{entry.candidate.text}</p>
                <Score label="Embedding cosine" value={entry.semantic} />
                <Score label="Word-count cosine" value={entry.lexical} />
                {stage === 5 && (
                  <p className="fine">
                    <strong>Authored reading</strong> ·{" "}
                    {entry.candidate.reading}
                  </p>
                )}
              </li>
            ))}
          </ol>
          {stage === 5 && (
            <p className="meaning-equation">
              Read the claims themselves. Close vectors can disagree about
              whether an action happened or which instruction comes first.
            </p>
          )}
        </>
      )}
      {stage === 6 && (
        <>
          <label htmlFor="meaning-draft">
            Editable query for word-count comparison
          </label>
          <textarea
            id="meaning-draft"
            value={draft ?? scenario.query}
            maxLength={180}
            onChange={(event) => edit(event.target.value)}
          />
          <label htmlFor="meaning-candidate">Candidate sentence</label>
          <select
            id="meaning-candidate"
            value={candidateIndex}
            onChange={(event) => selectCandidate(Number(event.target.value))}
          >
            {scenario.candidates.map((entry, index) => (
              <option key={entry.title} value={index}>
                {entry.title}
              </option>
            ))}
          </select>
          <p className="meaning-source">{candidate.text}</p>
          <Score
            label="Editable query · word-count cosine"
            value={lexicalScore(draft ?? scenario.query, candidate.text).cosine}
          />
          <p>
            Counted words ·{" "}
            {lexicalWords(draft ?? scenario.query).join(", ") ||
              "None. The query has zero length, so cosine is undefined."}
          </p>
          <button onClick={() => edit(null)}>Restore recorded wording</button>
          <p className="fine">
            Edited text uses word counts. Choose a recorded comparison in the
            earlier lessons to inspect its embedding scores.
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
      {stage >= 2 && (
        <button onClick={observe}>I checked the comparison</button>
      )}
      <details>
        <summary>Model and recording</summary>
        <p>
          {data.provenance.id} · Apache-2.0 · {data.provenance.dimensions}{" "}
          dimensions · up to {data.provenance.maxTokens} input tokens.
        </p>
        <p className="fine">
          Revision <code>{data.provenance.revision}</code>. Recorded using
          Sentence Transformers{" "}
          {data.provenance.libraries["sentence-transformers"]} on{" "}
          {data.provenance.device}. The Python stepper uses a fixed worked
          example for each lesson.
        </p>
      </details>
    </section>
  );
}

function Score({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="meaning-score">
      <span>{label}</span>
      <strong>{score(value)}</strong>
      <div className="meaning-scale" aria-hidden="true">
        {value !== null && (
          <span
            style={{
              left: (value >= 0 ? 50 : 50 + 50 * value) + "%",
              width: Math.abs(value) * 50 + "%",
            }}
          />
        )}
      </div>
    </div>
  );
}
