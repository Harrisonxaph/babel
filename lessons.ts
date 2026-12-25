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
  [
    "Split",
    "Take a sentence apart",
    "Imagine putting each word on its own tile. Python keeps these pieces in order in a list.",
    "The dot selects split. Empty parentheses call it with no extra rules. Runs of whitespace separate items. Square brackets surround the list, commas divide items and quotes show strings.",
    "Add three spaces or a new line between words. The gaps disappear. Clear the box to see an empty list.",
    "split on whitespace",
    "text.split",
    "The two spaces make one break. Keep the exclamation mark attached.",
  ],
  [
    "First",
    "Find the first word",
    "Python labels the first tile 0. That label is its index, the distance from the start.",
    "Square brackets after words select an item. Zero means move zero places from the start. You get a string.",
    "Remove every word. There is no first item. Check for an empty list before selecting in a real program.",
    "select the first item",
    "words[1]",
    "Start at zero. Read only the first tile.",
  ],
  [
    "Last",
    "Read from the end",
    "The end of a message might carry a destination. Count backwards to find it even when the message grows.",
    "A minus sign inside the brackets counts from the end. Minus one selects the last item. Minus two selects the one before it.",
    "Append a destination and watch the last position move. Try a single word. It is both first and last.",
    "select the last item using a negative index",
    "words[0]",
    "Count one step back from the end.",
  ],
  [
    "Slice",
    "Take a range of words",
    "Cut out the middle of a command. Python calls this kind of selection a slice.",
    "In [1:3] the colon divides start from stop. Start at index 1 and stop before 3. A slice returns a list, even for a single match.",
    "Try just one word. A slice stops safely at the end and can return an empty list.",
    "slice from index 1 up to but excluding 3",
    "words[1:2]",
    "Take the second and third items. Leave the fourth behind.",
  ],
  [
    "Join",
    "Rebuild the message",
    "Turn a list of words into one string, like a game mission name. Choose what should go between words.",
    "The quoted hyphen is a string. Its dot selects join. Parentheses pass the list of strings to join. The separator goes only between items.",
    "Choose a space. Compare the original double gap with the single gap in the result. Split lost the spacing.",
    "join the list with a hyphen",
    '" ".join(words)',
    "One hyphen belongs between the two words.",
  ],
  [
    "Tokens",
    "Should punctuation stand alone?",
    "A token is a piece a program treats as one unit. A word counter and a punctuation detector may need different pieces.",
    "The first dot calls replace with two quoted strings separated by a comma. Add spaces around each !, then the second dot calls split on that new string.",
    "Try Indie’s robot, ready?! Compare the comma and question mark. A rule for ! alone cannot understand every sentence.",
    "put one space on each side of each ! using replace, then split on whitespace",
    "text.split()",
    "The ! gets its own place in the list.",
  ],
  [
    "Loops",
    "Visit one word at a time",
    "A robot reads commands in order. A loop repeats the same instruction for each item, even if the same command appears twice.",
    "for starts a loop. The name before in holds one item from the list after in. A colon starts the block. Four spaces indent the line that repeats.",
    "Select the second go. Notice how the same word returns at a different position. Clear the sentence to skip the loop entirely.",
    "Start a loop over the list. Use the singular form of its name for each item.",
    "for word words:",
    "Follow the commands in order. The last item is printed last.",
  ],
  [
    "Conditions",
    "Print only the go commands",
    "Sometimes a robot should act only when a test passes. A condition decides whether the next indented lines run.",
    "if asks a yes or no question. Two equals signs compare values. One equals sign assigns a value. The colon opens a block indented four more spaces.",
    "Change go to Go. Compare exact matching with lowercase matching. Which commands disappear?",
    "Check whether the current item equals the string go.",
    'if word = "go":',
    "The first item fails the test. Only the exact lowercase match prints.",
  ],
  [
    "Dictionaries",
    "Keep a tally for one word",
    "Give a total a label, like go. A dictionary pairs each label (a key) with its current value.",
    "Square brackets look up a key. Read its old count on the right, add one with + and store the new count on the left with =.",
    "Add two go commands. Follow the count from zero. Try a sentence without go and inspect the starting value.",
    "Increase the stored go count by one. Read and write the same key.",
    'counts["go"] = 1',
    "Only lowercase go adds one. Go does not match.",
  ],
  [
    "Frequencies",
    "Count every distinct word",
    "The number of times a word appears is its frequency. Give every new command its own tally as you encounter it.",
    "Use the current item as the dictionary key. Store the old count plus one. Quoting the variable name would put every item under the same literal key.",
    "Try go go! Go. A space separates items but punctuation stays attached. Are those three different commands?",
    "Store old plus one under the current item in the dictionary.",
    'counts["word"] = old + 1',
    "Repeated words share a key. Print the dictionary with curly brackets, single quotes and one space after the colon.",
  ],
  [
    "Counter",
    "Count with a Python tool",
    "Python includes a ready-made counting tool. Compare its totals with the dictionary you built one step at a time.",
    "Call Counter with the list in parentheses and assign the returned collection of counts. It stores each distinct item and its frequency.",
    "Try an empty sentence. Looking up a missing key in Counter gives zero. Ordinary dictionary brackets would raise KeyError.",
    "Create the count collection with Counter and the list. Use the name read by print.",
    'counts = Counter("words")',
    "The script asks for go. A missing key in Counter gives zero.",
  ],
  [
    "Ranking",
    "Sort by frequency",
    "Which command occurs most often? Put larger counts first. When two totals tie, keep the word seen first ahead.",
    "The dot selects most_common. Empty parentheses request every pair. The returned list holds tuples, fixed pairs written as (word, count).",
    "Try stop go go stop. Both occur twice. Reverse the first two words and see what breaks the tie.",
    "Assign the list of all pairs to ranking using the counting tool’s sorting method.",
    "ranking = counts.most_common",
    "Give the larger count first. Use [('word', 2), ('other', 1)] with the actual words.",
  ],
  [
    "Functions",
    "Make a reusable text tool",
    "Instead of trimming every message by hand, define a function once. Call it whenever you need a clean copy.",
    "def names the function. The indented return passes back a trimmed string. Printing alone would leave the caller with None.",
    "Add spaces inside the message and at both ends. Which spaces does strip preserve?",
    "Define clean with parameter value. Return the result of strip.",
    "def clean(value):\n    print(value.strip())",
    "Remove spaces at the edges only.",
  ],
  [
    "Parameters",
    "Give the tool another input",
    "A parameter is a temporary name for an input. A second one lets the caller choose which separator to replace.",
    "The first input is the text. The second supplies the separator. In the indented body, replace that separator with one space and return the copy.",
    "Replace the underscore in red_alert. Try an input with two underscores. Each one becomes a space.",
    "Define clean with parameters value and separator. Return a copy with that separator replaced by a single space.",
    'def clean(value, separator):\n    return value.replace("separator", " ")',
    "Replace the underscore with one space. Quoting the parameter name would search for the letters in separator.",
  ],
  [
    "Unicode",
    "Compare two spellings of é",
    "A letter and its accent may be stored separately. Unicode normalisation can give equivalent spellings the same sequence of code points.",
    'Call normalize with the form name "NFC" first and the text second. Return the resulting text. NFC keeps accents.',
    "Each U+ label identifies one Unicode code point. The e and its accent become one é. A visual check alone would miss this change.",
    "Return the NFC form using normalize and the function’s input.",
    'return normalize(value, "NFC")',
    "Enter the single composed letter é. NFC combines e with the accent.",
  ],
  [
    "Punctuation",
    "Keep meaningful symbols",
    "Punctuation can be part of a name. A job description that mentions C++ can change meaning if you delete every plus sign.",
    "replace returns a copy. Assign it to the local name so the next iteration starts from that copy.",
    "Compare C++ and C. Try a robot warning with a question mark. Can you recover the question from the result alone?",
    "Replace each current mark with an empty string and save the copy under the same input name.",
    'value.replace(mark, "")',
    "Remove the listed punctuation while keeping the letters.",
  ],
  [
    "Stop words",
    "Protect the word not",
    "A stop word is a common word you choose to leave out. That choice depends on the question you want to answer.",
    "Use not in to keep words absent from the stop list. The colon starts the block that appends a kept word.",
    "Try removing not as well. Would you send the resulting safety message to a robot?",
    "Test whether the current item is absent from stop.",
    "if word in stop:",
    "Skip the and is. Join the remaining words with one space.",
  ],
  [
    "Stemming",
    "Test a shortcut for endings",
    "A stemmer cuts words down to help match related forms. This tiny English rule removes one final ing. It can produce fragments.",
    "removesuffix checks the end of a string. It leaves the rest intact, even when the remaining letters make no sense.",
    "Compare playing, running and spring without commas. Which shortened forms could mislead a search?",
    "Assign the current item without a final ing to stem.",
    'stem = word.replace("ing", "")',
    "Remove the last ing once. A word with ing in the middle keeps it.",
  ],
  [
    "Lemmas",
    "Look up a base form",
    "A lemma is a dictionary form. A small lookup can connect went to go without slicing letters. Our example knows only four forms.",
    "Use get with the current item as both the lookup key and the fallback. Unknown words survive unchanged.",
    "Try running shoes. Running might describe the shoes. Our four-entry table does not inspect context. Compare with the suffix rule.",
    "Look up the current item in forms and use that same item as the fallback. Save it as lemma.",
    'lemma = forms.get(word, "")',
    "Look up both words. Mice becomes mouse and went becomes go.",
  ],
  [
    "Literal",
    "Find the same letters",
    "A regular expression is a rule for finding text. Start with ordinary letters. Python’s re library can collect every match, even inside a longer name.",
    "Assign the exact letters to rule in double quotes. findall reads from left to right and returns a list of non-overlapping matches.",
    "Compare the two Mars matches. Select the second, then choose Whole word. Why did MarsBot disappear?",
    "Assign the literal string Mars to rule.",
    'rule = "mars"',
    "Only the capitalised spelling matches. Put the string inside a list.",
  ],
  [
    "Digits",
    "Recognise a shape",
    "A rover ID changes from one mission to another. Search for two digits in a row instead of guessing their values.",
    "[0-9] matches one digit from zero to nine. The number inside curly braces says how many times to repeat it. Here the brackets belong to the pattern string, not a Python list.",
    "Try 12345. Python takes 12, then 34. The last digit has no partner. Compare with Three digits.",
    "Assign the two-digit rule using [0-9] and braces.",
    'rule = "[0-9]2"',
    "Keep the leading zero. The result is a list of strings.",
  ],
  [
    "Salary",
    "Which amounts are pay?",
    "A pound sign gives you a clue. Match a common advertised amount shape, then read the surrounding words before treating it as salary.",
    "In a raw string the r before the quotes keeps backslashes intact. Match £, two digits, a comma and three digits. A backslash and b check for a word edge. A dot in a Python pattern matches almost any character, so keep the literal comma.",
    "Inspect the kit budget. It matches too. Add £50k and compare the broader rule. Check £48,000.50 for a partial hit.",
    "Assign a raw pattern for £, two digits, a comma, three digits and a final word boundary.",
    'rule = r"£[0-9]{2}.[0-9]{3}\\b"',
    "Keep the pound sign and comma inside the quoted list item.",
  ],
  [
    "Dates",
    "Separate shape from meaning",
    "A date can look right and still be impossible. Match two digits, a slash, two digits, a slash and four digits. Then check the calendar.",
    "Surround the date with word boundaries. A boundary checks the edge of a word without taking a character. The slashes match themselves.",
    "Select each date. Can you tell which number is the month? Try 29/02/2028 and 29/02/2027. Only one is a leap year.",
    "Assign a raw slash-date pattern with two, two and four digits between word boundaries.",
    'rule = r"\\b[0-9]{2}/[0-9]{2}/[0-9]{2}\\b"',
    "Copy the date into a one-item list. Do not decide the order for the reader.",
  ],
  [
    "Tools",
    "Find names without fragments",
    "Look for either Python or SQL. Avoid counting SQL inside NoSQL by checking where each name starts and ends.",
    "A vertical bar separates alternatives. Place a word boundary at both ends of each name. Python tries alternatives from left to right.",
    "Add C++ and choose Add C++. Each backslash before a plus sign makes that plus literal. Check whether Python refers to a snake or a programming language.",
    "Assign a raw rule for whole Python or SQL names, in that order.",
    'rule = r"Python|SQL"',
    "SQL matches on its own. NoSQL has no word boundary before the S.",
  ],
  [
    "Reuse",
    "Run two searches with one function",
    "A job advert has more than one kind of detail. Write the search once and pass it a different rule each time.",
    "Return findall with the rule first and the source second. A returned list can be stored and reused by the caller.",
    "Add a second salary and another tool. Switch fields and trace each result to its own position in the advert.",
    "Return findall using the function’s two parameters in their original order.",
    "return findall(source, pattern)",
    "The output is a list containing two lists. Tools come first, then amounts.",
  ],
  [
    "Records",
    "Build a record with evidence",
    "Give each list of matches a name. A dictionary keeps amounts, dates and tools separate even when one field has no matches.",
    "Use brackets and a quoted key to store the list returned by findall. Keep amounts and dates as written until you verify their meaning.",
    "Delete the date. Its field should become an empty list. Now replace Salary with Budget. Does the amount still match?",
    "Store the matches from rule and text under the tools key of result.",
    'result["tools"] = rule',
    "Keep all three keys in order. The amounts and dates lists are empty. Only tools contains SQL.",
  ],
  [
    "Word counts",
    "Count a word by hand",
    "Count moon in two short reports. Each occurrence adds one. This number is a feature, a measured detail a program can use.",
    "Call count with the exact term and assign the returned integer. Capital letters and punctuation affect the spelling.",
    "Count moon by hand in A and B before clicking a term. Change one moon to Moon and compare.",
    "Store the number of occurrences of moon in words. In the transfer example, count dog.",
    'result = words.count("Moon")',
    "Match the lowercase spelling exactly. An uppercase M changes the match.",
  ],
  [
    "Vectors",
    "Put counts in fixed positions",
    "A list of counts in a shared order is a vector. A bag of words keeps how often each word appears and drops its position in the sentence.",
    "Loop through vocab and append the count for each term. Keep zeros so a position always refers to the same word.",
    "Reorder the words in B without introducing a new term. Its counts stay the same when you read the same columns.",
    "Append the count of the current term to result.",
    "result.append(term)",
    "Use the vocabulary order. Keep the zero for rover.",
  ],
  [
    "Matrix",
    "Place both documents in one table",
    "A matrix is a rectangular table of numbers. We use a row for each document and a column for each term.",
    "Append the completed row to result at the end of each document. Each row uses the same columns.",
    "Add a word found only in B. Compare its new column in both rows.",
    "Append the finished row to result after counting its terms.",
    "result.append(words)",
    "Separate the two rows with a comma. Every row has a count for each column.",
  ],
  [
    "Dot product",
    "Multiply matching positions",
    "Give shared terms a contribution by multiplying their counts. Add those products to get a dot product.",
    "The asterisk multiplies the pair. Add its product to the previous total and assign the new total to result.",
    "Inspect moon and dog. Predict how the total changes when you add one more moon to B.",
    "Add the product of left and right to the running result.",
    "result = left * right",
    "Multiply each pair first. Add all three products.",
  ],
  [
    "Length",
    "Measure the size of a vector",
    "A vector can point in the same direction after you double its counts. Its length still grows. Squaring and taking a square root gives a measure of that size.",
    "Multiply each count by itself and add the products. sqrt returns the number which, when squared, gives that sum.",
    "Double every count in A by repeating the whole text. Check how much its length changes.",
    "Assign the square root of squares to result.",
    "result = squares * squares",
    "Nine plus sixteen equals twenty-five. Python prints its square root as a float.",
  ],
  [
    "Cosine",
    "Compare the pattern of counts",
    "Cosine similarity compares the direction of two count vectors. Repeating every word proportionally leaves the direction unchanged. A score of one means the proportions agree.",
    "Divide the dot product by both lengths multiplied together. Parentheses group that product. Skip the division when a length is zero.",
    "Make B a doubled copy of A. Compare dot product and cosine. Clear A to see what happens when it has no direction.",
    "Divide dot by the product of length_a and length_b, using parentheses.",
    "result = dot / length_a * length_b",
    "Zero divided by a positive number is zero. A zero denominator would be a different situation.",
  ],
  [
    "TF-IDF",
    "Give rare terms more weight",
    "A word found in every report tells you less about which report is which. TF-IDF gives extra weight to terms that appear in fewer documents.",
    "Multiply the term’s count by its inverse document frequency. This convention uses 1 + ln((1 + document count) / (1 + document frequency)).",
    "Select dog. Add document C without changing B. Why does B’s weight for dog change? Try replacing dog in C with a new word.",
    "Multiply tf and idf, then store the result.",
    "result = tf + idf",
    "Both adjusted counts are equal, so their ratio is one and its natural log is zero.",
  ],
];
export const modules = [
  { start: 0, title: "Word Laboratory" },
  { start: 7, title: "Text Disassembly" },
  { start: 13, title: "Word Intelligence" },
  { start: 19, title: "Cleaning Laboratory" },
  { start: 26, title: "Pattern Detective" },
  { start: 33, title: "Language Mathematics" },
];
export function moduleOf(i: number) {
  return modules.reduce((active, m) => (i >= m.start ? m : active), modules[0]);
}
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
  Number.isInteger(i) && i >= 0 && i < lessons.length;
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
