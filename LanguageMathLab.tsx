import { useState } from "react";
import { Calculator, Lightbulb, RotateCcw } from "lucide-react";
import { lessons } from "./lessons";
import {
  buildMatrix,
  compareVectors,
  DOCUMENT_LIMIT,
  SAMPLE_DOCUMENTS,
  weightMatrix,
} from "./languageMath";

const DOC_LABELS = ["A", "B", "C"];
const display = (value: number) =>
  Number.isInteger(value) ? String(value) : value.toFixed(3);

export function LanguageMathLab({
  i,
  observe,
}: {
  i: number;
  observe: () => void;
}) {
  const stage = i - 33;
  const [documents, setDocuments] = useState([...SAMPLE_DOCUMENTS, "dog dog"]);
  const [third, setThird] = useState(false);
  const [choice, setChoice] = useState("");
  const corpus = stage === 6 && third ? documents : documents.slice(0, 2);
  const { tokens, terms, rows } = buildMatrix(corpus);
  const weights = stage === 6 ? weightMatrix(rows, terms.length) : undefined;
  const focus = terms.includes(choice)
    ? choice
    : stage === 6 && terms.includes("dog")
      ? "dog"
      : terms[0];
  const column = terms.indexOf(focus);
  const comparison = compareVectors(rows[0], rows[1]);
  const weightedComparison = weights
    ? compareVectors(weights.weighted[0], weights.weighted[1])
    : undefined;
  const weightRows = weights?.weighted ?? rows;

  function reset() {
    setDocuments([...SAMPLE_DOCUMENTS, "dog dog"]);
    setThird(false);
    setChoice("");
  }

  return (
    <section className="language-math">
      <header>
        <Calculator />
        Document calculator
        <button onClick={reset}>
          <RotateCcw />
          Reset
        </button>
      </header>
      <div className="corpus">
        {corpus.map((text, index) => {
          const id = index === 0 ? "source" : "document-" + DOC_LABELS[index];
          return (
            <div key={id}>
              <label htmlFor={id}>Document {DOC_LABELS[index]}</label>
              <textarea
                id={id}
                maxLength={DOCUMENT_LIMIT}
                value={text}
                onChange={(event) => {
                  const value = event.target.value;
                  setDocuments((previous) =>
                    previous.map((document, row) =>
                      row === index ? value : document,
                    ),
                  );
                }}
              />
            </div>
          );
        })}
      </div>
      {stage === 6 && (
        <button aria-pressed={third} onClick={() => setThird(!third)}>
          {third ? "Remove document C" : "Add document C"}
        </button>
      )}
      <p className="fine">
        Live browser calculation · Split at whitespace, keep case and
        punctuation, and put columns in the order terms first appear. The Python
        stepper keeps its worked example.
      </p>
      {terms.length ? (
        <>
          <div className="term-picker">
            <label htmlFor="math-term">Inspect a term</label>
            <select
              id="math-term"
              value={focus}
              onChange={(event) => setChoice(event.target.value)}
            >
              {terms.map((term) => (
                <option key={term} value={term}>
                  {term}
                </option>
              ))}
            </select>
          </div>
          {stage === 0 ? (
            <div aria-live="polite">
              {tokens.map((words, row) => (
                <div className="count-evidence" key={row}>
                  <strong>
                    Document {DOC_LABELS[row]} · {rows[row][column]}{" "}
                    {rows[row][column] === 1 ? "match" : "matches"}
                  </strong>
                  <p>
                    {words.length
                      ? words.map((word, index) =>
                          word === focus ? (
                            <mark key={index}>{word} </mark>
                          ) : (
                            <span key={index}>{word} </span>
                          ),
                        )
                      : "Empty document"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div
              className="matrix-scroll"
              tabIndex={0}
              role="region"
              aria-label={
                weights
                  ? "TF-IDF matrix, scroll for more terms"
                  : "Count matrix, scroll for more terms"
              }
            >
              <table>
                <caption>
                  {stage === 1
                    ? "Aligned count vectors"
                    : weights
                      ? "TF-IDF weights"
                      : "Document-term counts"}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Doc</th>
                    {terms.map((term) => (
                      <th
                        key={term}
                        scope="col"
                        className={term === focus ? "term-active" : undefined}
                      >
                        {term}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weightRows.map((row, index) => (
                    <tr key={index}>
                      <th scope="row">{DOC_LABELS[index]}</th>
                      {row.map((value, position) => (
                        <td
                          key={terms[position]}
                          className={
                            position === column ? "term-active" : undefined
                          }
                        >
                          {display(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {stage > 0 && stage < 3 && (
            <p className="count-evidence">
              “{focus}” · A has {rows[0][column]}, B has {rows[1][column]}. A
              zero keeps the column aligned even when the word is absent.
            </p>
          )}
        </>
      ) : (
        <p className="count-evidence">
          No terms yet. Enter text to build a vocabulary. Both documents have
          zero counts.
        </p>
      )}
      {stage >= 3 && stage <= 5 && (
        <div className="math-readout" aria-live="polite">
          {stage !== 4 && (
            <>
              <label>Dot product</label>
              <p className="formula">
                {terms.length && column >= 0 ? (
                  <>
                    “{focus}” contributes {rows[0][column]} × {rows[1][column]}{" "}
                    = {comparison.products[column]}
                  </>
                ) : (
                  "There are no term pairs."
                )}
              </p>
              <p className="result">
                <strong>{comparison.dot}</strong>
                <span>Sum of all paired products</span>
              </p>
            </>
          )}
          {stage >= 4 && (
            <>
              <label>Vector lengths</label>
              <p className="formula">
                {column >= 0 && (
                  <>
                    “{focus}” contributes {rows[0][column]}² for A and{" "}
                    {rows[1][column]}² for B.
                    <br />
                  </>
                )}
                Square every count, add the squares and take the square root.
              </p>
              <p className="result">
                <strong>{comparison.lengths.map(display).join(" / ")}</strong>
                <span>
                  √{comparison.squares[0]} for A · √{comparison.squares[1]} for
                  B
                </span>
              </p>
            </>
          )}
          {stage === 5 && (
            <>
              <label>Cosine similarity</label>
              {comparison.cosine === null ? (
                <p className="warning">
                  Undefined cosine. At least one length is zero, so the division
                  has a zero denominator.
                </p>
              ) : (
                <p className="result">
                  <strong>{display(comparison.cosine)}</strong>
                  <span>
                    {comparison.dot} ÷ ({display(comparison.lengths[0])} ×{" "}
                    {display(comparison.lengths[1])})
                  </span>
                </p>
              )}
            </>
          )}
          {terms.length > 0 && (
            <details>
              <summary>Check each term’s arithmetic</summary>
              <ul className="math-terms">
                {terms.map((term, position) => (
                  <li key={term}>
                    <strong>{term}</strong>
                    {stage !== 4 && (
                      <span>
                        {rows[0][position]} × {rows[1][position]} ={" "}
                        {comparison.products[position]}
                      </span>
                    )}
                    {stage >= 4 && (
                      <span>
                        A² {rows[0][position] ** 2} · B²{" "}
                        {rows[1][position] ** 2}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
      {weights && (
        <div className="math-readout" aria-live="polite">
          <label>TF-IDF calculation</label>
          {column >= 0 && (
            <>
              <p className="formula">
                “{focus}” appears in {weights.df[column]} of {corpus.length}{" "}
                documents.
              </p>
              <p className="formula">
                IDF = 1 + ln((1 + {corpus.length}) ÷ (1 + {weights.df[column]}))
                ≈ {weights.idf[column].toFixed(5)}
              </p>
              <p className="formula">
                {rows.map((row, index) => (
                  <span key={index}>
                    {DOC_LABELS[index]} · {row[column]} ×{" "}
                    {weights.idf[column].toFixed(5)} ≈{" "}
                    {display(weights.weighted[index][column])}
                    <br />
                  </span>
                ))}
              </p>
            </>
          )}
          <p className="formula">
            A and B cosine · counts{" "}
            {comparison.cosine === null
              ? "undefined"
              : display(comparison.cosine)}{" "}
            · weights{" "}
            {weightedComparison?.cosine == null
              ? "undefined"
              : display(weightedComparison.cosine)}
          </p>
          <p className="fine">
            TF uses the raw count. ln means natural logarithm. We use smoothed
            IDF and skip row normalisation. The table and equations round values
            for display. Calculations keep full precision. A rare typo can also
            receive extra weight.
          </p>
        </div>
      )}
      <div className="tip">
        <Lightbulb />
        <div>
          <strong>Try this</strong>
          <p>{lessons[i][4]}</p>
        </div>
      </div>
      {stage >= 2 && (
        <button onClick={observe}>I checked the term contributions</button>
      )}
    </section>
  );
}
