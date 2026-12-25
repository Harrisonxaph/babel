import { useState } from "react";
import { FlaskConical, Lightbulb, RotateCcw } from "lucide-react";
import {
  classify,
  corpus,
  countsFor,
  duplicates,
  evaluation,
  fittedModel,
  outcome,
  summarise,
  topics,
  type Algorithm,
  type Model,
  type Quadrant,
  type Report,
  type Topic,
} from "./classifier";
import { lessons } from "./lessons";

const TOPIC_NAMES = { robotics: "Robotics", space: "Space" };
const MODEL_NAMES = { logistic: "Logistic regression", bayes: "Naive Bayes" };
const CELL_NAMES = {
  TN: "True negative",
  FP: "False positive",
  FN: "False negative",
  TP: "True positive",
};
const SAMPLE = "moon rover motor controller";

export function ClassifierLab({
  i,
  observe,
}: {
  i: number;
  observe: () => void;
}) {
  const stage = i - 40;
  const [scenario, setScenario] = useState<Topic>("robotics");
  const [algorithm, setAlgorithm] = useState<Algorithm>("logistic");
  const [source, setSource] = useState<string | null>(null);
  const [draftLabels, setDraftLabels] = useState<
    Partial<Record<string, Topic>>
  >({});
  const activeModel =
    stage === 3 ? "logistic" : stage === 4 ? "bayes" : algorithm;
  const model = fittedModel(activeModel, scenario);

  function reset() {
    setScenario("robotics");
    setAlgorithm("logistic");
    setSource(null);
  }

  return (
    <section className="classifier">
      <header>
        <FlaskConical /> Topic classifier
      </header>
      <div className="classifier-stage" key={i}>
        {stage === 0 && (
          <Labels
            labels={draftLabels}
            mark={(id, topic) =>
              setDraftLabels((previous) => ({ ...previous, [id]: topic }))
            }
          />
        )}
        {stage === 1 && <Split />}
        {stage === 2 && <Features model={model} />}
        {stage >= 3 && (
          <>
            <fieldset>
              <legend>Training label for “orbit motor controller”</legend>
              <div className="row">
                {topics.map((topic) => (
                  <button
                    key={topic}
                    aria-pressed={scenario === topic}
                    onClick={() => setScenario(topic)}
                  >
                    {TOPIC_NAMES[topic]}
                  </button>
                ))}
              </div>
              <p className="fine">
                This selects a pipeline fitted with that editorial label. The
                held-out reports and their reference labels stay fixed.
              </p>
            </fieldset>
            {stage >= 5 && (
              <fieldset>
                <legend>Model</legend>
                <div className="row">
                  {(Object.keys(MODEL_NAMES) as Algorithm[]).map((name) => (
                    <button
                      key={name}
                      aria-pressed={activeModel === name}
                      onClick={() => setAlgorithm(name)}
                    >
                      {MODEL_NAMES[name]}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            {stage <= 4 ? (
              <Prediction
                model={model}
                source={source ?? SAMPLE}
                edit={setSource}
              />
            ) : (
              <Evaluation model={model} metrics={stage === 6} />
            )}
          </>
        )}
      </div>
      <div className="tip">
        <Lightbulb />
        <div>
          <strong>Try this</strong>
          <p>{lessons[i][4]}</p>
        </div>
      </div>
      <div className="row">
        {stage >= 2 && (
          <button onClick={observe}>I checked the evidence</button>
        )}
        {stage >= 3 && (
          <button
            onClick={reset}
            disabled={
              scenario === "robotics" &&
              algorithm === "logistic" &&
              source === null
            }
          >
            <RotateCcw /> Reset model choices
          </button>
        )}
      </div>
      <p className="fine">
        Fictional space and robotics reports. The browser scores text locally
        with parameters exported from scikit-learn. The Python stepper replays a
        fixed training example.
      </p>
    </section>
  );
}

function Labels({
  labels,
  mark,
}: {
  labels: Partial<Record<string, Topic>>;
  mark: (id: string, topic: Topic) => void;
}) {
  const reports = corpus.filter(
    ({ partition, id }) => partition === "train" && !duplicates[id],
  );
  const [id, select] = useState("T12");
  const answer = labels[id];
  const report = reports.find((row) => row.id === id)!;
  return (
    <>
      <p className="fine">
        {Object.keys(labels).length} of {reports.length} training reports
        labelled in this session. Your practice labels stay here. To compare two
        fits for the mixed report, use its training-label switch in the model
        lessons.
      </p>
      <label htmlFor="labelling-report">Training report</label>
      <select
        id="labelling-report"
        value={id}
        onChange={(event) => select(event.target.value)}
      >
        {reports.map(({ id, text }) => (
          <option key={id} value={id}>
            {id} · {text}
            {labels[id] ? " ✓" : ""}
          </option>
        ))}
      </select>
      <pre>{report.text}</pre>
      <p>Which topic would you assign?</p>
      <div className="row">
        {topics.map((topic) => (
          <button
            key={topic}
            aria-pressed={answer === topic}
            onClick={() => mark(id, topic)}
          >
            {TOPIC_NAMES[topic]}
          </button>
        ))}
      </div>
      {answer && (
        <p className="classifier-result" role="status">
          Your label is <strong>{TOPIC_NAMES[answer]}</strong>. The corpus
          editor chose <strong>{TOPIC_NAMES[report.label]}</strong>.{" "}
          {id === "T12"
            ? "The report contains language from both topics. Later you can compare models fitted with either choice."
            : "Read the words in context and explain your choice."}
        </p>
      )}
    </>
  );
}

function Split() {
  const [partition, choose] = useState<Report["partition"]>("train");
  const trainCount = corpus.filter(
    (row) => row.partition === "train" && !duplicates[row.id],
  ).length;
  return (
    <>
      <div className="row">
        <button
          aria-pressed={partition === "train"}
          onClick={() => choose("train")}
        >
          Training · {trainCount}
        </button>
        <button
          aria-pressed={partition === "held"}
          onClick={() => choose("held")}
        >
          Held out · {evaluation.length}
        </button>
      </div>
      <p>
        The source family stays in one partition. The counts above exclude
        token-equivalent copies, so repeated text cannot earn extra credit.
      </p>
      <ul className="report-list">
        {corpus
          .filter((row) => row.partition === partition)
          .map((row) => (
            <li key={row.id}>
              <small>
                {row.id} · {row.family}
              </small>
              <strong>{row.text}</strong>
              <span>
                {duplicates[row.id]
                  ? "Excluded copy of " + duplicates[row.id]
                  : TOPIC_NAMES[row.label]}
              </span>
            </li>
          ))}
      </ul>
    </>
  );
}

function Features({ model }: { model: Model }) {
  const [source, edit] = useState("moon telescope spectrometer");
  const { counts, unknown } = countsFor(source, model);
  const known = model.terms.filter((term) => counts.has(term));
  return (
    <>
      <label htmlFor="feature-report">Report to transform</label>
      <textarea
        id="feature-report"
        maxLength={240}
        value={source}
        onChange={(event) => edit(event.target.value)}
      />
      <p className="classifier-result">
        Vocabulary from training · <strong>{model.terms.length} columns</strong>
      </p>
      <p>
        <strong>Counts in fitted columns</strong> ·{" "}
        {known.map((term) => term + " × " + counts.get(term)).join(", ") ||
          "All zero"}
      </p>
      <p>
        <strong>Outside the vocabulary</strong> · {unknown.join(", ") || "None"}
      </p>
      <details>
        <summary>Inspect the fitted vocabulary</summary>
        <p>{model.terms.join(", ")}</p>
      </details>
      <p className="fine">
        The lab extracts ASCII letter sequences and folds capitals. Transform
        uses the existing columns and discards unknown words.
      </p>
    </>
  );
}

const decimal = (value: number) => value.toFixed(3);
const percent = (value: number) => (100 * value).toFixed(1) + "%";

function Prediction({
  source,
  edit,
  model,
}: {
  source: string;
  edit: (text: string) => void;
  model: Model;
}) {
  const result = classify(source, model);
  const other = fittedModel(
    model.model === "logistic" ? "bayes" : "logistic",
    model.scenario as Topic,
  );
  const comparison = classify(source, other);
  return (
    <>
      <label htmlFor="source">Report to classify</label>
      <textarea
        id="source"
        maxLength={240}
        value={source}
        onChange={(event) => edit(event.target.value)}
      />
      <div className="row">
        <button onClick={() => edit(SAMPLE)}>Rover expedition</button>
        <button onClick={() => edit("satellite orbit robot arm")}>
          Orbital repair
        </button>
      </div>
      <div className="classifier-result" aria-live="polite">
        <span>{MODEL_NAMES[model.model as Algorithm]}</span>
        <strong>{TOPIC_NAMES[result.label]}</strong>
        <small>
          Model probability for space · {percent(result.probabilities[1])}
        </small>
        <span>
          {MODEL_NAMES[other.model as Algorithm]} predicts{" "}
          {TOPIC_NAMES[comparison.label]}
        </span>
      </div>
      {result.evidence.length === 0 && (
        <p className="warning">
          The report has no known terms. The prediction comes entirely from the
          model’s starting scores.
        </p>
      )}
      {result.unknown.length > 0 && (
        <p className="fine">Ignored terms · {result.unknown.join(", ")}</p>
      )}
      <details open>
        <summary>Inspect the space score minus the robotics score</summary>
        <p>
          The score difference starts at {decimal(result.baseline)}. Add each
          term’s contribution below. A positive total favors space.
        </p>
        <ul className="report-list compact">
          {result.evidence.map(({ term, count, contribution }) => (
            <li key={term}>
              <span>
                {term} × {count}
              </span>
              <strong>
                {contribution > 0 ? "+" : ""}
                {decimal(contribution)}
              </strong>
            </li>
          ))}
        </ul>
        <p>
          <strong>Total · {decimal(result.difference)}</strong>
        </p>
        <p className="fine">
          {model.model === "logistic"
            ? "The logistic function turns this difference into a probability between zero and one."
            : "Naive Bayes adds log probabilities. A report with only one known word can receive a high model probability."}{" "}
          These scores come from a tiny fictional corpus. A score of 80% does
          not establish that the model is correct eight times out of ten on new
          reports.
        </p>
      </details>
    </>
  );
}

function Evaluation({ model, metrics }: { model: Model; metrics: boolean }) {
  const [positive, select] = useState<Topic>("space");
  const [subset, filter] = useState<Topic | "all">("all");
  const [cell, inspect] = useState<Quadrant>("FN");
  const negative = topics.find((topic) => topic !== positive)!;
  const results = evaluation
    .filter((report) => subset === "all" || report.label === subset)
    .map((report) => ({
      report,
      predicted: classify(report.text, model).label,
    }));
  const summary = summarise(results, positive);
  const shown = results.filter((entry) => outcome(entry, positive) === cell);
  const matrix = [
    [negative, "TN", "FP"],
    [positive, "FN", "TP"],
  ] as const;
  return (
    <>
      <p>
        {results.length} unique held-out reports · Rows show editorial labels
        and columns show predictions.
      </p>
      <p className="fine">
        If you use these results to choose a model or change labels, use fresh
        reports for a final test.
      </p>
      {metrics && (
        <div className="classifier-options">
          <label htmlFor="positive-topic">Positive topic</label>
          <select
            id="positive-topic"
            value={positive}
            onChange={(event) => select(event.target.value as Topic)}
          >
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {TOPIC_NAMES[topic]}
              </option>
            ))}
          </select>
          <label htmlFor="metric-scope">Reports to count</label>
          <select
            id="metric-scope"
            value={subset}
            onChange={(event) => filter(event.target.value as Topic | "all")}
          >
            <option value="all">All held-out reports</option>
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {TOPIC_NAMES[topic]} reference labels only
              </option>
            ))}
          </select>
          {subset !== "all" && (
            <p className="fine">
              Practice subset. Use all held-out reports for the full evaluation.
            </p>
          )}
        </div>
      )}
      <table className="confusion">
        <caption>
          Confusion matrix · Select a cell to inspect its reports
        </caption>
        <thead>
          <tr>
            <th scope="col">Actual label</th>
            <th scope="col">Predicted {TOPIC_NAMES[negative]}</th>
            <th scope="col">Predicted {TOPIC_NAMES[positive]}</th>
          </tr>
        </thead>
        <tbody>
          {matrix.map(([topic, ...cells]) => (
            <tr key={topic}>
              <th scope="row">{TOPIC_NAMES[topic]}</th>
              {cells.map((key) => (
                <td key={key}>
                  <button
                    aria-pressed={key === cell}
                    onClick={() => inspect(key)}
                  >
                    <strong>{summary.counts[key]}</strong>
                    <span>{CELL_NAMES[key]}</span>
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="classifier-evidence">
        <strong>{CELL_NAMES[cell]} reports</strong>
        {shown.length ? (
          <ul className="report-list">
            {shown.map(({ report, predicted }) => (
              <li key={report.id}>
                <small>{report.id}</small>
                <strong>{report.text}</strong>
                <span>
                  Actual {TOPIC_NAMES[report.label]} · Predicted{" "}
                  {TOPIC_NAMES[predicted]}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No reports in this cell.</p>
        )}
      </div>
      {metrics && (
        <div className="metrics">
          <div>
            <strong>
              Precision ·{" "}
              {summary.precision === null
                ? "Undefined"
                : percent(summary.precision)}
            </strong>
            <span>
              {summary.counts.TP} ÷ {summary.predicted} predicted positives
            </span>
            {summary.precision === null && (
              <span>There are no predicted positives.</span>
            )}
          </div>
          <div>
            <strong>
              Recall ·{" "}
              {summary.recall === null ? "Undefined" : percent(summary.recall)}
            </strong>
            <span>
              {summary.counts.TP} ÷ {summary.actual} actual positives
            </span>
            {summary.recall === null && (
              <span>There are no actual positives.</span>
            )}
          </div>
        </div>
      )}
    </>
  );
}
