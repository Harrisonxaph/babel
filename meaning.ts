import { buildMatrix, compareVectors } from "./languageMath";

export type Candidate = {
  title: string;
  text: string;
  reading: string;
  vector: number[];
};
export type ScoreKind = "semantic" | "lexical";

export function lexicalWords(text: string) {
  return (text.match(/[A-Za-z]+/g) ?? []).map((word) => word.toLowerCase());
}

export function lexicalScore(query: string, candidate: string) {
  const { rows, terms } = buildMatrix(
    [query, candidate].map((text) => lexicalWords(text).join(" ")),
  );
  return { ...compareVectors(rows[0], rows[1]), terms, rows };
}

export function rankCandidates(
  query: string,
  vector: number[],
  candidates: Candidate[],
  mode: ScoreKind,
) {
  return candidates
    .map((candidate, index) => ({
      candidate,
      index,
      semantic: compareVectors(vector, candidate.vector).cosine,
      lexical: lexicalScore(query, candidate.text).cosine,
    }))
    .sort(
      (a, b) =>
        (b[mode] ?? -Infinity) - (a[mode] ?? -Infinity) || a.index - b.index,
    );
}
