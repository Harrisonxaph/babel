import documentLessons from "./document_lessons.json" with { type: "json" };
import transformerLessons from "./transformer_lessons.json" with { type: "json" };
import meaningFixtures from "./meaning_fixtures.json" with { type: "json" };
import entityFixtures from "./entity_fixtures.json" with { type: "json" };
import classifierLessons from "./classifier_lessons.json" with { type: "json" };
import languageMath from "./language_math.json" with { type: "json" };
import patterns from "./patterns.json" with { type: "json" };
import cleaning from "./cleaning.json" with { type: "json" };
import recordings from "./intelligence.json" with { type: "json" };
import traces from "./traces.json" with { type: "json" };
import { lessons } from "./lessons";
export type Step = {
  number: number;
  note?: string;
  line: string;
  output: string;
  values: Record<string, unknown>;
  display?: Record<string, string | undefined>;
  types?: Record<string, string | undefined>;
};
export function recording(
  i: number,
  example = 0,
): { steps: Step[]; lines: string[] } {
  if (i >= 68) return documentLessons[i - 68];
  if (i >= 61) return transformerLessons[i - 61];
  if (i >= 54) return meaningFixtures.lessons[i - 54];
  if (i >= 47) return entityFixtures.lessons[i - 47].examples[example];
  if (i >= 40) return classifierLessons[i - 40];
  if (i >= 33) return languageMath[i - 33];
  if (i >= 26) return patterns[i - 26];
  if (i >= 19) return cleaning[i - 19];
  if (i >= 13) return recordings[i - 13];
  const steps = traces[i].steps.map((s, k) => ({ ...s, number: k + 1 }));
  return { steps, lines: steps.map((s) => s.line) };
}
export function reasoning(i: number, step: Step, next?: Step) {
  if (step.note) return step.note;
  const line = step.line.trim(),
    word = JSON.stringify(step.values.word);
  if (line.startsWith("for ")) {
    if (!next || next.number <= step.number || next.number > step.number + 1)
      return "Python checks for another item. The list is exhausted, so the loop ends. The last value of word stays available.";
    return (
      lessons[13][3] + " Python assigns " + word + " to word for this pass."
    );
  }
  if (line.startsWith("if "))
    return (
      lessons[14][3] +
      (next?.number === step.number + 1
        ? " The comparison is True. Run the next line."
        : " The comparison is False. Skip the indented line and return to for.")
    );
  if (line.startsWith("counts = {"))
    return (
      "Curly brackets create a dictionary. " +
      (i === 15
        ? "The quoted go is a key. The colon pairs it with the starting value zero."
        : "Empty curly brackets here mean there are no keys yet.")
    );
  if (line.startsWith("old ="))
    return (
      "The dot selects get. In parentheses the comma separates the key from a fallback. Look up " +
      word +
      " or use zero if missing. Store that value in old."
    );
  if (line.startsWith("counts["))
    return (
      lessons[i][3] +
      " The block is complete. Python goes back to for to check for another item."
    );
  if (line.startsWith("from "))
    return "collections is part of Python’s standard library. from selects that module and import makes its Counter tool available by name.";
  if (line.startsWith("counts = Counter")) return lessons[17][3];
  if (line.startsWith("ranking")) return lessons[i][3];
  if (line === "print(word)")
    return (
      "Parentheses pass the current word to print. It writes " +
      word +
      " on a new output line. The indented block ends here, so Python returns to for."
    );
  if (line.startsWith("print(counts["))
    return "The brackets look up the count for the quoted key go. Parentheses pass that number to print. This line has no indentation, so it runs once after counting.";
  return "";
}

export function practiceFor(i: number) {
  if (i >= 68) return documentLessons[i - 68];
  if (i >= 61) return transformerLessons[i - 61];
  if (i >= 54) return meaningFixtures.lessons[i - 54];
  if (i >= 47) return entityFixtures.lessons[i - 47];
  if (i >= 40) return classifierLessons[i - 40];
  if (i >= 33) return languageMath[i - 33];
  if (i >= 26) return patterns[i - 26];
  if (i >= 19) return cleaning[i - 19];
  if (i >= 13) return recordings[i - 13];
  return traces[i];
}
