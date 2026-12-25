import type { WorkspaceDocument } from "./workspaceImport";
import { lexicalScore } from "./meaning";

export type FindingKind = "Salary" | "Location" | "Technology";
export type Finding = {
  kind: FindingKind;
  value: string;
  quote: string;
  start: number;
  end: number;
};

const currency = "(?:£|\\$|€|GBP\\s+|USD\\s+|EUR\\s+)";
const number = "(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\\.[0-9]{1,2})?[kK]?";
const salary = new RegExp(
  "\\b(?:base salary|salary range|starting salary|annual salary|salary|pay range|hourly rate|compensation)\\b" +
    "[ \\t]*(?:(?:[:=]|[–—-]|of\\b|is\\b)[ \\t]*)?" +
    "((?:from[ \\t]+|up to[ \\t]+)?" +
    currency +
    "[ \\t]*" +
    number +
    "(?:[ \\t]*(?:to|[–—-])[ \\t]*(?:" +
    currency +
    "[ \\t]*)?" +
    number +
    ")?" +
    "(?:[ \\t]+(?:per[ \\t]+(?:year|annum|month|week|day|hour)|annually|hourly|a[ \\t]+year|p\\.a\\.))?)" +
    "(?![\\p{L}\\p{N}]|[.,][0-9])",
  "giu",
);
const location =
  /(?:^|[\r\n|;])([ \t]*(?:[-•][ \t]*)?(?:work location|job location|location|based in|located in)[ \t]*(?::|[–—-])[ \t]*)([^\r\n|;]{1,120})(?=[\r\n|;]|$)/giu;
const practicalLocation =
  /\b(?:based|located) in[ \t]+([^\r\n.;|]{1,100})(?=[\r\n.;|]|$)/giu;

const aliases = [
  ["Python"],
  ["SQL"],
  ["PostgreSQL", "Postgres"],
  ["SQLite"],
  ["JavaScript", "ECMAScript"],
  ["TypeScript"],
  ["Node.js", "nodejs"],
  ["React"],
  ["Vue.js", "Vue"],
  ["HTML"],
  ["CSS"],
  ["Java"],
  ["C++"],
  ["C#"],
  [".NET", "dotnet"],
  ["Power BI"],
  ["Excel"],
  ["Pandas"],
  ["NumPy"],
  ["scikit-learn", "sklearn"],
  ["spaCy"],
  ["PyTorch"],
  ["TensorFlow"],
  ["Docker"],
  ["Kubernetes", "K8s"],
  ["AWS", "Amazon Web Services"],
  ["Azure"],
  ["GCP", "Google Cloud"],
  ["Git"],
  ["GitHub Actions"],
  ["Linux"],
  ["Terraform"],
  ["Apache Spark", "Spark"],
  ["dbt"],
  ["REST API", "REST APIs"],
];
const technologyNames = new Map(
  aliases.flatMap(([name, ...synonyms]) =>
    [name, ...synonyms].map((alias) => [alias.toLowerCase(), name]),
  ),
);
const technologyPattern = new RegExp(
  [...technologyNames.keys()]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|"),
  "gi",
);
const wordPart = (character: string | undefined) =>
  !!character && /[\p{L}\p{N}\p{M}_]/u.test(character);

export function analyseDocument(text: string): Finding[] {
  const points = Array.from(text);
  const indices: number[] = [];
  let unit = 0;
  points.forEach((point, index) => {
    indices[unit] = index;
    unit += point.length;
  });
  indices[unit] = points.length;
  const findings: Finding[] = [];
  function add(
    kind: FindingKind,
    value: string,
    startUnit: number,
    endUnit: number,
  ) {
    findings.push({
      kind,
      value,
      quote: text.slice(startUnit, endUnit),
      start: indices[startUnit],
      end: indices[endUnit],
    });
  }
  for (const match of text.matchAll(salary)) {
    // A range delimiter or a comma followed by digits may indicate a truncated amount.
    const rest = text.slice(match.index + match[0].length);
    if (/^[ \t]*(?:[–—-]|to\b)/i.test(rest)) continue;
    add("Salary", match[1], match.index, match.index + match[0].length);
  }
  function addLocation(
    raw: string,
    evidenceStart: number,
    evidenceEnd: number,
  ) {
    const value = raw.trim().replace(/\.$/, "");
    if (
      !value ||
      /^(?:tbd|n\/a|varies|not specified|unknown|to be confirmed)$/i.test(value)
    )
      return;
    add("Location", value, evidenceStart, evidenceEnd);
  }
  for (const match of text.matchAll(location)) {
    const start =
      match.index + (match[0].length - match[1].length - match[2].length);
    addLocation(match[2], start, match.index + match[0].length);
  }
  for (const match of text.matchAll(practicalLocation)) {
    if (
      !findings.some(
        (f) =>
          f.kind === "Location" &&
          f.start <= indices[match.index] &&
          f.end > indices[match.index],
      )
    )
      addLocation(match[1], match.index, match.index + match[0].length);
  }
  for (const match of text.matchAll(technologyPattern)) {
    const start = indices[match.index],
      end = indices[match.index + match[0].length];
    if (wordPart(points[start - 1]) || wordPart(points[end])) continue;
    add(
      "Technology",
      technologyNames.get(match[0].toLowerCase())!,
      match.index,
      match.index + match[0].length,
    );
  }
  return findings.sort((a, b) => a.start - b.start);
}

export type Analysis = { document: WorkspaceDocument; findings: Finding[] };

export function skillFrequency(analyses: Analysis[]) {
  const map = new Map<
    string,
    { skill: string; mentions: number; documents: number }
  >();
  for (const { findings } of analyses) {
    const seen = new Set<string>();
    for (const finding of findings) {
      if (finding.kind !== "Technology") continue;
      const row = map.get(finding.value) ?? {
        skill: finding.value,
        mentions: 0,
        documents: 0,
      };
      row.mentions++;
      if (!seen.has(finding.value)) row.documents++;
      seen.add(finding.value);
      map.set(finding.value, row);
    }
  }
  return [...map.values()].sort(
    (a, b) => b.mentions - a.mentions || a.skill.localeCompare(b.skill, "en"),
  );
}

export function compareDocuments(a: Analysis, b: Analysis) {
  const aSkills = skillFrequency([a]).map(({ skill }) => skill);
  const bSkills = skillFrequency([b]).map(({ skill }) => skill);
  return {
    shared: aSkills.filter((skill) => bSkills.includes(skill)),
    onlyA: aSkills.filter((skill) => !bSkills.includes(skill)),
    onlyB: bSkills.filter((skill) => !aSkills.includes(skill)),
    similarity: lexicalScore(a.document.text, b.document.text).cosine,
  };
}

function csvCell(value: string | number) {
  const raw = String(value);
  // Spreadsheet formulas can begin after whitespace or common control characters.
  const safe =
    /^[\s\p{Cc}\p{Cf}]*[=+@\-＝＋＠－]/u.test(raw) || /^[\t\r\n]/.test(raw)
      ? "'" + raw
      : raw;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function reportCsv(analyses: Analysis[]) {
  const observations = analyses.flatMap(({ document, findings }) => {
    const prefix = [
      document.id,
      document.title,
      document.source?.file ?? "",
      document.source?.record ?? "",
    ];
    return findings.length
      ? findings.map((f) => [
          ...prefix,
          f.kind,
          f.value,
          f.quote,
          f.start,
          f.end,
        ])
      : [[...prefix, "", "", "", "", ""]];
  });
  return (
    [
      [
        "document_id",
        "title",
        "source_file",
        "source_record",
        "field",
        "value",
        "evidence",
        "start",
        "end_exclusive",
      ],
      ...observations,
    ]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n") + "\r\n"
  );
}

export function reportJson(analyses: Analysis[]) {
  return JSON.stringify(
    {
      version: 1,
      offsets: "Zero-based Unicode code points; end excluded",
      documents: analyses.map(({ document, findings }) => ({
        ...document,
        findings,
      })),
    },
    null,
    2,
  );
}
