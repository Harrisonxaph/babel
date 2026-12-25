export type Span = { text: string; label: string; start: number; end: number };
export type Token = Omit<Span, "label"> & {
  pos: string;
  dep: string;
  head: number;
};
export type Finding = {
  model?: Span;
  reference?: Span;
  status:
    | "Match"
    | "Wrong label"
    | "Wrong boundaries"
    | "Wrong boundaries and label"
    | "Missing"
    | "Unexpected";
};

export function sourceParts<T extends Pick<Span, "start" | "end">>(
  text: string,
  ranges: T[],
) {
  const characters = Array.from(text);
  let previous = 0;
  const parts = ranges.map((range, index) => {
    const before = characters.slice(previous, range.start).join("");
    previous = range.end;
    return {
      before,
      match: characters.slice(range.start, range.end).join(""),
      index,
    };
  });
  return { parts, tail: characters.slice(previous).join("") };
}

export function reviewEntities(model: Span[], expected: Span[]): Finding[] {
  const findings: Finding[] = [];
  const matched = new Set<number>();
  const remaining: Span[] = [];
  const pending: Span[] = [];
  for (const reference of expected) {
    const index = model.findIndex(
      (span, i) =>
        !matched.has(i) &&
        span.start === reference.start &&
        span.end === reference.end,
    );
    if (index < 0) {
      pending.push(reference);
      continue;
    }
    matched.add(index);
    findings.push({
      reference,
      model: model[index],
      status: model[index].label === reference.label ? "Match" : "Wrong label",
    });
  }
  for (const reference of pending) {
    let best = -1;
    let mostOverlap = 0;
    model.forEach((span, index) => {
      if (matched.has(index)) return;
      const overlap =
        Math.min(reference.end, span.end) -
        Math.max(reference.start, span.start);
      if (overlap > mostOverlap) {
        best = index;
        mostOverlap = overlap;
      }
    });
    if (best < 0) {
      remaining.push(reference);
      continue;
    }
    matched.add(best);
    findings.push({
      reference,
      model: model[best],
      status:
        model[best].label === reference.label
          ? "Wrong boundaries"
          : "Wrong boundaries and label",
    });
  }
  for (const reference of remaining)
    findings.push({ reference, status: "Missing" });
  model.forEach((span, index) => {
    if (!matched.has(index))
      findings.push({ model: span, status: "Unexpected" });
  });
  return findings.sort(
    (a, b) => (a.reference ?? a.model)!.start - (b.reference ?? b.model)!.start,
  );
}

const pos = {
  ADJ: "Adjective",
  ADP: "Adposition",
  ADV: "Adverb",
  AUX: "Auxiliary verb",
  CCONJ: "Coordinating conjunction",
  DET: "Determiner",
  NOUN: "Noun",
  NUM: "Number",
  PART: "Particle",
  PRON: "Pronoun",
  PROPN: "Proper noun",
  PUNCT: "Punctuation",
  VERB: "Verb",
};
const relations = {
  ROOT: "Root",
  advcl: "Adverbial clause",
  aux: "Auxiliary",
  auxpass: "Passive auxiliary",
  compound: "Compound",
  det: "Determiner",
  dobj: "Direct object",
  mark: "Clause marker",
  neg: "Negation",
  nsubj: "Subject",
  nsubjpass: "Passive subject",
  pobj: "Object of a preposition",
  prep: "Prepositional modifier",
  punct: "Punctuation",
};
const entity = {
  PERSON: "Person",
  ORG: "Organisation",
  GPE: "Country, city or state",
  FAC: "Facility",
  DATE: "Date or period",
  LOC: "Other location",
};

export function describeLabel(code: string, layer: "pos" | "dep" | "entity") {
  const labels: Record<string, string> = { pos, dep: relations, entity }[layer];
  return labels[code] ?? code;
}
