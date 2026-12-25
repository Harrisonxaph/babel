import { pieces } from "./pieces";

export const SAMPLE_DOCUMENTS = ["moon moon rover", "moon rover dog"];
export const DOCUMENT_LIMIT = 80;

export function buildMatrix(documents: string[]) {
  const tokens = documents.map((document) =>
    pieces(document).map((piece) => piece.text),
  );
  const terms = Array.from(new Set(tokens.flat()));
  const rows = tokens.map((words) => {
    const counts = new Map<string, number>();
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
    return terms.map((term) => counts.get(term) ?? 0);
  });
  return { tokens, terms, rows };
}

export function compareVectors(a: number[], b: number[]) {
  if (a.length !== b.length)
    throw new Error("Use the same vocabulary for both vectors.");
  const products = a.map((value, index) => value * b[index]);
  const dot = products.reduce((sum, product) => sum + product, 0);
  const squares = [a, b].map((row) =>
    row.reduce((sum, value) => sum + value * value, 0),
  );
  const lengths = squares.map((total) => Math.sqrt(total));
  const denominator = lengths[0] * lengths[1];
  // Rounding error can place a similarity just outside its mathematical range.
  const cosine =
    denominator === 0 ? null : Math.max(-1, Math.min(1, dot / denominator));
  return { products, dot, squares, lengths, cosine };
}

export function weightMatrix(rows: number[][], termCount: number) {
  const df = Array.from(
    { length: termCount },
    (_, column) => rows.filter((row) => row[column] > 0).length,
  );
  const idf = df.map(
    (frequency) => 1 + Math.log((1 + rows.length) / (1 + frequency)),
  );
  return {
    df,
    idf,
    weighted: rows.map((row) =>
      row.map((count, column) => count * idf[column]),
    ),
  };
}
