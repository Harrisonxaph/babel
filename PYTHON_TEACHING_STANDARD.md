# Teaching Python

Start with three to ten lines, one new idea and an everyday motivation. Offer a small counterexample. Explain the right side of assignment first. Trace only real completed operations and label the mode. Distinguish output, return value and mutation.

|Syntax|First explanation|
|---|---|
|Quotes and names|Quotes delimit literal characters. A bare variable looks up its value.|
|= and ==|One equals sign assigns a value to a name. Two compare values and produce True or False. Explain != and ordering before use.|
|() and .|Parentheses call a function with supplied inputs. A dot selects a tool on a value. Empty parentheses run it without extra inputs.|
|Comma|Separates inputs. In replace, give the old text first and new text second.|
|[]|Square brackets make a list or select a position. Explain zero-based indexing and boundaries before slicing.|
|{}|Curly brackets can hold a dictionary pairing keys with values. Explain the colon between each pair’s parts.|
|Colon and indentation|A colon after a loop, condition or function header starts a block. Indent its body four spaces to show which lines belong together.|
|Parameters and return|Parameters are local names for inputs. A call supplies actual values. return ends the function and hands a value to the caller. print displays text and returns None.|

Introduce future syntax in its own worked lesson before testing it. Explain object and method relationships before classes. Translate formulas into tiny manual calculations. Provide optional depth and a diagnosis prompt before showing a solution.

In M4 name the caller, call inputs, local parameters and returned value separately. Explain that def creates a function and skips over its body until called. Demonstrate the difference between returning and printing. Use four spaces per level in these lessons. When a narrow display wraps a line, its single line number still identifies the whole statement.

In Pattern Detective, distinguish Python string syntax from the symbols inside the pattern. Explain raw strings before backslashes, digit ranges before repetition, and literal names before alternatives. Start with one match and identify the final excluded position. Show why a quoted list item can contain leading zeros. A printed match is evidence of shape only. Give the learner a counterexample before inviting a wider rule.

In Language Mathematics, name each term’s shared column before multiplying counts. Show a flat vector before a nested matrix. Explain how zip pairs items and truncates to the shorter input. Teach one numeric operation at a time, then show the actual substituted values and distinguish stored precision from printed rounding.

For supervised classification, align each report with its label and hold evaluation examples aside before calling fit. Compare fit, transform and predict using a tiny input. Explain the output of tolist and the use of a named argument such as labels= in the confusion matrix. Read conditional expressions starting with their condition. Connect each metric denominator to a count a learner can recover from the table.

In Entity Explorer, explain the Language object as a callable pipeline and the Doc object as text with annotations. A dot reads an attribute such as token.pos_. Parentheses call the pipeline. Explain indices for tokens separately from code point offsets for spans. Show a short source slice and support the exercise with a concrete expected reading of the sentence.

In Meaning Laboratory, separate counting elements with len from measuring Euclidean length. Explain what encode accepts and what its named normalisation option changes. Show the array conversion with tolist, and use a small excerpt of the actual numeric values. With sorted, explain the function used for the key and why reverse=True changes the order.

In Transformer Explorer, introduce one tensor axis at a time. For attention, explain the prompt, head, query and key axes before indexing a row. For logits, show the vocabulary axis and how argmax returns the ID. Compare a source offset with a token position and vocabulary ID. Explain the named dim argument when softmax is called and the two symbols in != when comparing IDs.

In Document Workspace lessons, read a quoted CSV field before calling DictReader. Explain next as fetching one row at a time. Distinguish a JSON string from the Python objects returned by loads. Use a short source and an emoji to teach offsets and the excluded end. Teach spreadsheet safeguards using a fictional title and simple punctuation. Keep the short CPython examples distinct from the live bounded workspace rules.

In the Academy, present the function header and required return value before asking for an implementation. Explain additional cases in terms of real defects, such as losing a duplicate when a count resets or confusing the last character with the excluded end. Compare actual and expected values for the worked example. Use the visible failure to prompt a small hand trace. After a check, ask the learner to explain why the function would also work on empty input or repeated text. Different supported Python solutions can pass.
