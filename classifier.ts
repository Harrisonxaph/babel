import data from "./classifier_models.json" with { type: "json" };

export type Topic = "robotics" | "space";
export type Algorithm = "logistic" | "bayes";
export type Report = {
  id: string;
  text: string;
  label: Topic;
  family: string;
  partition: "train" | "held";
};

export const corpus = data.corpus as Report[];
export const evaluation = data.heldIds.map((id) =>
  corpus.find((report) => report.id === id)!,
);
export const duplicates: Readonly<Partial<Record<string, string>>> =
  data.duplicates;
export const topics: Topic[] = ["robotics", "space"];
export type Model = (typeof data.models)[number];

export function fittedModel(model: Algorithm, scenario: Topic): Model {
  return data.models.find(
    (entry) => entry.model === model && entry.scenario === scenario,
  )!;
}

export function countsFor(source: string, model: Model) {
  const counts = new Map<string, number>();
  for (const word of source.match(/[A-Za-z]+/g) ?? []) {
    const term = word.toLowerCase();
    counts.set(term, (counts.get(term) ?? 0) + 1);
  }
  const columns = new Set(model.terms);
  const unknown = [...counts.keys()].filter((term) => !columns.has(term));
  return { counts, unknown };
}

export function classify(source: string, model: Model) {
  const { counts, unknown } = countsFor(source, model);
  const scores = [...model.offsets];
  const evidence = model.terms.flatMap((term, column) => {
    const count = counts.get(term) ?? 0;
    if (!count) return [];
    scores.forEach((_, row) => {
      scores[row] += model.weights[row][column] * count;
    });
    const contribution =
      count * (model.weights[1][column] - model.weights[0][column]);
    return [{ term, count, contribution }];
  });
  const winner = scores[1] > scores[0] ? 1 : 0;
  const largest = Math.max(...scores);
  const numerators = scores.map((score) => Math.exp(score - largest));
  const denominator = numerators[0] + numerators[1];
  return {
    label: model.classes[winner] as Topic,
    probabilities: numerators.map((value) => value / denominator),
    difference: scores[1] - scores[0],
    baseline: model.offsets[1] - model.offsets[0],
    evidence,
    unknown,
  };
}

export type Result = { report: Report; predicted: Topic };
export const quadrants = ["TN", "FP", "FN", "TP"] as const;
export type Quadrant = (typeof quadrants)[number];

export function outcome(
  { report, predicted }: Result,
  positive: Topic,
): Quadrant {
  if (report.label === positive) return predicted === positive ? "TP" : "FN";
  return predicted === positive ? "FP" : "TN";
}

export function summarise(results: Result[], positive: Topic) {
  const counts = { TN: 0, FP: 0, FN: 0, TP: 0 };
  for (const result of results) counts[outcome(result, positive)]++;
  const predicted = counts.TP + counts.FP;
  const actual = counts.TP + counts.FN;
  return {
    counts,
    predicted,
    actual,
    precision: predicted ? counts.TP / predicted : null,
    recall: actual ? counts.TP / actual : null,
  };
}
