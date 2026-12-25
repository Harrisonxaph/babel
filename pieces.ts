export type Piece = { text: string; start: number; end: number };
export function pieces(source: string, detach = false): Piece[] {
  const pattern = detach
    ? /[^!\p{White_Space}\u001c-\u001f]+|!/gu
    : /[^\p{White_Space}\u001c-\u001f]+/gu;
  return Array.from(source.matchAll(pattern), (match) => {
    const start = Array.from(source.slice(0, match.index)).length;
    return { text: match[0], start, end: start + Array.from(match[0]).length };
  });
}
export function disassemble(i: number, s: string, separator = "-") {
  const tokens = pieces(s, i === 12);
  const kept = tokens.filter((_, k) =>
    i === 8
      ? k === 0
      : i === 9
        ? k === tokens.length - 1
        : i === 10
          ? k >= 1 && k < 3
          : true,
  );
  const items = kept.map((t) => t.text);
  const result =
    i === 8 || i === 9 ? items[0] : i === 11 ? items.join(separator) : items;
  return { tokens, kept, result };
}
