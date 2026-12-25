import { pieces } from "./pieces";
export const labels = [
  "Trim edges",
  "Replace separator",
  "Unicode NFC",
  "Remove ! ? . , +",
  "Remove stop words",
  "Strip final ing",
  "Look up lemmas",
];
const lemmas = new Map([
  ["dogs", "dog"],
  ["mice", "mouse"],
  ["went", "go"],
  ["running", "run"],
]);
export function clean(
  input: string,
  rule: number,
  negation = false,
  separator = "_",
) {
  const words = pieces(input).map((p) => p.text);
  switch (rule) {
    case 0:
      return input.replace(
        /^[\p{White_Space}\u001c-\u001f]+|[\p{White_Space}\u001c-\u001f]+$/gu,
        "",
      );
    case 1:
      return input.split(separator).join(" ");
    case 2:
      return input.normalize("NFC");
    case 3:
      return input.replace(/[!?.,+]/g, "");
    case 4:
      return words
        .filter((w) => w !== "the" && w !== "is" && !(negation && w === "not"))
        .join(" ");
    case 5:
      return words
        .map((w) => (w.endsWith("ing") ? w.slice(0, -3) : w))
        .join(" ");
    case 6:
      return words.map((w) => lemmas.get(w) ?? w).join(" ");
    default:
      throw Error("Unknown rule");
  }
}
export function processText(
  source: string,
  rules: number[],
  negation: boolean,
  separator: string,
) {
  let value = source;
  return labels.flatMap((label, k) => {
    if (!rules.includes(k)) return [];
    const before = value;
    value = clean(before, k, negation, separator);
    return [{ label, before, value, index: k }];
  });
}
