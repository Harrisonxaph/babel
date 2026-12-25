export type TokenScore = {
  id: number;
  token: string;
  logit: number;
  probability: number;
};
export type Distribution = {
  top: TokenScore[];
  otherLogSumExp: number;
  otherProbability: number;
  total: number;
};

export function probabilitiesFromLogits(
  distribution: Distribution,
  selectedId: number,
  adjustment: number,
) {
  const logits = distribution.top.map(
    ({ id, logit }) => logit + (id === selectedId ? adjustment : 0),
  );
  const max = Math.max(...logits, distribution.otherLogSumExp);
  const weights = logits.map((logit) => Math.exp(logit - max));
  const otherWeight = Math.exp(distribution.otherLogSumExp - max);
  const denominator = weights.reduce(
    (sum, weight) => sum + weight,
    otherWeight,
  );
  const visible = weights.map((weight) => weight / denominator);
  const other = otherWeight / denominator;
  return {
    visible,
    other,
    total: visible.reduce((sum, value) => sum + value, other),
  };
}
