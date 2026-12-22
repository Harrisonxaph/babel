import traces from "./traces.json" with { type: "json" };
export const lessons = [
  [
    "Strings",
    "Give text a name",
    "Python calls a piece of text a string. Give it a name so you can use it again without typing the whole sentence.",
    "Use the value behind text. Quotes around a name would store the letters t-e-x-t instead.",
    "Change Indie to Nova. Look for Nova in the result. Expand the assignment to see why quotes matter.",
    "store the original value",
    '"text"',
    "An exact copy keeps the original spelling.",
  ],
  [
    "Length",
    "Count every character",
    "A form may have a character limit. Ask Python how long a message is with len().",
    "Parentheses pass text to len. It returns a whole number, called an integer (int). Spaces count too.",
    "Delete the space before the rocket. Python counts Unicode code points. One visible symbol such as 👩‍🚀 can contain several.",
    "count the code points",
    '"len(text)"',
    "Count the space between A and B too.",
  ],
  [
    "Lowercase",
    "Match mixed capitals",
    "A search for rover can miss Rover. Make a lowercase copy before comparing words.",
    "The dot finds a string tool called a method. Empty parentheses run lower without extra information. It returns lowercase text.",
    "Compare MARS and Mars. Both become mars. What information disappears?",
    "make a lowercase copy",
    "text.lower",
    "Only the capital A needs to change.",
  ],
  [
    "Uppercase",
    "Make a signal stand out",
    "Put a robot warning in capitals while keeping the original for its log.",
    "The dot selects upper. Empty parentheses call it. The returned string uses capital letters where available.",
    "Try Straße. The German ß expands to SS. Capitalisation can change length.",
    "make an uppercase copy",
    "text.lower()",
    "Keep the punctuation and change both letters.",
  ],
  [
    "Trim",
    "Clean the edges",
    "Copied job titles often have hidden spaces at either end. Remove just those edges.",
    "The dot selects strip. With empty parentheses it removes surrounding whitespace, including tabs and line breaks.",
    "Try adding spaces between AI and lab. The gap inside stays. Avoid trimming meaningful indentation.",
    "remove outer whitespace",
    "text.strip",
    "Keep the one inner space.",
  ],
  [
    "Replace",
    "Swap matching text",
    "Change a word in a game message. Python looks for an exact sequence of characters, even inside another word.",
    "The dot selects replace. Inside parentheses the comma separates two quoted strings. Find the first and substitute the second everywhere.",
    "Try hotdog and Dog. Check capitalisation and partial matches. An empty search inserts between characters and at both ends.",
    "replace every lowercase dog with bot",
    'text.replace("bot", "dog")',
    "The capital D prevents the first match.",
  ],
  [
    "Immutability",
    "Keep the original",
    "A string cannot be edited in place. This is called immutability. Watch what happens when you ignore a returned value.",
    "The dot selects lower and () runs it. This time = saves the returned lowercase value under result. The name text still points to the original.",
    "Compare both printed lines. A return hands a value back to your code. Printing displays it and returns None, Python’s marker for no value.",
    "save a lowercase copy while preserving the source",
    "text.lower()",
    "First print the unchanged original, then the saved lowercase value.",
  ],
];
export function preview(i: number, s: string, a = "dog", b = "bot") {
  switch (i) {
    case 1:
      return Array.from(s).length;
    case 2:
    case 6:
      return s.toLowerCase();
    case 3:
      return s.toUpperCase();
    case 4:
      return s.replace(
        /^[\p{White_Space}\u001c-\u001f]+|[\p{White_Space}\u001c-\u001f]+$/gu,
        "",
      );
    case 5:
      return a
        ? s.split(a).join(b)
        : [b, ...Array.from(s).map((c) => c + b)].join("");
    default:
      return s;
  }
}
export const kinds = [
  "Viewed",
  "Guided",
  "Prediction",
  "Repair",
  "Implementation",
  "Transfer",
  "Self-report",
  "Assisted",
  "AI observation",
] as const;
export type Entry = {
  lesson: number;
  kind: (typeof kinds)[number];
  pass: boolean;
  time: number;
};
export type Progress = { version: 1; lesson: number; events: Entry[] };
const validLesson = (i: number) =>
  Number.isInteger(i) && i >= 0 && i < traces.length;
export function parse(raw: string): Progress {
  const p = JSON.parse(raw);
  if (p.version !== 1 || !validLesson(p.lesson) || !Array.isArray(p.events))
    throw Error();
  const events = p.events.map(({ lesson, kind, pass, time }: Entry) => {
    if (
      !validLesson(lesson) ||
      !kinds.includes(kind) ||
      typeof pass !== "boolean" ||
      !Number.isSafeInteger(time) ||
      time < 0 ||
      time > 8640000000000000
    )
      throw Error();
    return { lesson, kind, pass, time };
  });
  return { version: 1, lesson: p.lesson, events };
}
