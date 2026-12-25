// A bounded, fixed-width subset. Learner text never becomes executable regex.
export const MAX_SOURCE = 1200,
  MAX_PATTERN = 96;
export type Hit = { text: string; start: number; end: number };
type Part = {
  symbol: string;
  meaning: string;
  width: number;
  test: (chars: string[], i: number) => boolean;
};
const word = (c: string | undefined) => !!c && /[\p{L}\p{N}_]/u.test(c);
function branch(pattern: string) {
  const parts: Part[] = [];
  let rest = pattern;
  while (rest) {
    if (rest.startsWith("\\b")) {
      parts.push({
        symbol: "\\b",
        meaning:
          "A word edge. Check for a change between a letter, number or underscore and anything else, including the end of the text. No character is used.",
        width: 0,
        test: (s, i) => word(s[i - 1]) !== word(s[i]),
      });
      rest = rest.slice(2);
    } else if (rest.startsWith("[0-9]")) {
      const token = /^\[0-9\](?:\{([1-6])\})?/.exec(rest)!;
      const width = Number(token[1] ?? 1);
      parts.push({
        symbol: token[0],
        meaning:
          "Read exactly " +
          width +
          " digit" +
          (width === 1 ? "" : "s") +
          " from 0 to 9. Braces set the repeat count.",
        width,
        test: (s, i) => {
          for (let k = 0; k < width; k++)
            if (!s[i + k] || !/[0-9]/.test(s[i + k])) return false;
          return true;
        },
      });
      rest = rest.slice(token[0].length);
    } else {
      const literal = /^(?:[\p{L}\p{N} £€,:_\/-]|\\[.+$])/u.exec(rest)?.[0];
      if (!literal)
        throw Error(
          "Unsupported symbol near “" +
            rest.slice(0, 8) +
            "”. Use plain words, [0-9], {1} to {6} after digits, or the examples below.",
        );
      const value = literal.at(-1)!;
      const char = literal.startsWith("\\") ? value : literal;
      parts.push({
        symbol: literal,
        meaning:
          "Match " +
          JSON.stringify(char) +
          " exactly." +
          (literal.startsWith("\\")
            ? " The backslash makes this a literal character."
            : ""),
        width: 1,
        test: (s, i) => s[i] === char,
      });
      rest = rest.slice(literal.length);
    }
  }
  if (!parts.some((p) => p.width))
    throw Error(
      "Every alternative needs a character or digit to match. Try Mars.",
    );
  return parts;
}
export function scan(source: string, pattern: string) {
  if (source.length > MAX_SOURCE || pattern.length > MAX_PATTERN)
    throw Error("Shorten the text or pattern to fit the lab limits.");
  const alternatives = pattern.split("|");
  if (alternatives.length > 4)
    throw Error("Use at most four alternatives separated by |.");
  const paths = alternatives.map(branch);
  const chars = Array.from(source),
    hits: Hit[] = [];
  for (let start = 0; start < chars.length;) {
    let end = start;
    for (const path of paths) {
      let pos = start;
      if (
        path.every((part) => {
          if (!part.test(chars, pos)) return false;
          pos += part.width;
          return true;
        })
      ) {
        end = pos;
        hits.push({ text: chars.slice(start, end).join(""), start, end });
        break;
      }
    }
    start = end > start ? end : start + 1;
  }
  return { paths, hits };
}

function validDate(year: number, month: number, day: number) {
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return (
    day <=
    [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
  );
}
export function review(source: string, hit: Hit) {
  const { text, start, end } = hit,
    chars = Array.from(source);
  const after = chars.slice(end, end + 2).join("");
  if (/^[0-9]{2}\/[0-9]{2}\/[0-9]{4}$/.test(text)) {
    const [a, b, y] = text.split("/").map(Number);
    const dayFirst = validDate(y, b, a),
      monthFirst = validDate(y, a, b);
    if (!dayFirst && !monthFirst)
      return "Invalid calendar date in both day-first and month-first order.";
    if (dayFirst && monthFirst && a !== b)
      return "Ambiguous date. Day and month could be reversed. Keep the source spelling.";
    return dayFirst && monthFirst
      ? "Both orders give the same date."
      : "Only " +
          (dayFirst ? "day-first" : "month-first") +
          " order is calendar-valid. Check the source convention.";
  }
  if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(text)) {
    const [y, m, d] = text.split("-").map(Number);
    return validDate(y, m, d)
      ? "Calendar-valid year-first date. Verify its purpose."
      : "Invalid calendar date in year-first order.";
  }
  if (text.startsWith("£")) {
    if (/^[.,][0-9]/.test(after) || word(chars[end]))
      return "Possible partial amount. Check the characters that follow it.";
    return "Amount only. Check whether this is pay, a budget or another cost. No period or salary is inferred.";
  }
  if (
    (word(chars[start - 1]) && word(chars[start])) ||
    (word(chars[end - 1]) && word(chars[end]))
  )
    return "Partial word or number. Try a word boundary on each side.";
  return "Read the surrounding sentence to check what this match means.";
}
