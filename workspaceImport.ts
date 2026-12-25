export const MAX_DOCUMENTS = 12;
export const MAX_DOCUMENT_LENGTH = 12000;
export const MAX_FILE_BYTES = 256 * 1024;
export const MAX_JSON_BYTES = 8 * 1024 * 1024;
export const MAX_TITLE_LENGTH = 100;

export type Source = { file: string; record?: number };
export type DocumentDraft = { title: string; text: string; source?: Source };
export type WorkspaceDocument = DocumentDraft & { id: string };

export function validateDraft(draft: DocumentDraft): DocumentDraft {
  const title = draft.title.trim();
  if (!title || title.length > MAX_TITLE_LENGTH)
    throw new Error("Give each document a title of 1 to 100 characters.");
  if (!draft.text.trim() || draft.text.length > MAX_DOCUMENT_LENGTH)
    throw new Error(
      "Each document needs text and can contain up to 12,000 UTF-16 units.",
    );
  return { ...draft, title };
}

function rowsFromCsv(csv: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    field = "";
  let state: "start" | "plain" | "quote" | "closed" = "start";
  function finishField() {
    row.push(field);
    if (row.length > 32) throw new Error("CSV supports up to 32 columns.");
    field = "";
    state = "start";
  }
  function finishRow() {
    finishField();
    rows.push(row);
    if (rows.length > MAX_DOCUMENTS + 1)
      throw new Error("Import up to 12 documents at once.");
    row = [];
  }
  for (let i = 0; i < csv.length; i++) {
    const character = csv[i];
    if (state === "quote") {
      if (character === '"' && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else if (character === '"') state = "closed";
      else field += character;
      continue;
    }
    if (character === ",") finishField();
    else if (character === "\r" || character === "\n") {
      if (character === "\r" && csv[i + 1] === "\n") i++;
      finishRow();
    } else if (character === '"' && state === "start") state = "quote";
    else if (character === '"' || state === "closed")
      throw new Error("Invalid CSV quote in record " + (rows.length + 1) + ".");
    else {
      field += character;
      state = "plain";
    }
  }
  if (state === "quote")
    throw new Error("Close the quoted CSV field before the end of the file.");
  if (row.length || state !== "start") finishRow();
  return rows;
}

function parseCsv(text: string, file: string): DocumentDraft[] {
  const [header, ...records] = rowsFromCsv(text);
  const names = header?.map((value) => value.trim().toLowerCase()) ?? [];
  const title = names.indexOf("title"),
    body = names.indexOf("text");
  if (title < 0 || body < 0 || new Set(names).size !== names.length)
    throw new Error(
      "CSV needs a header with unique columns including title and text.",
    );
  if (records.some((row) => row.length !== names.length))
    throw new Error(
      "Every CSV row must have the same number of fields as its header.",
    );
  return records.map((row, index) => ({
    title: row[title],
    text: row[body],
    source: { file, record: index + 2 },
  }));
}

function parseJson(text: string, file: string): DocumentDraft[] {
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    throw new Error("This file does not contain valid JSON.");
  }
  const documents =
    typeof input === "object" && input !== null && "documents" in input
      ? input.documents
      : input;
  if (!Array.isArray(documents))
    throw new Error(
      "JSON needs a document array or an object with a documents array.",
    );
  if (documents.length > MAX_DOCUMENTS)
    throw new Error("Import up to 12 documents at once.");
  return documents.map((document, index) => {
    if (
      document === null ||
      typeof document !== "object" ||
      typeof document.title !== "string" ||
      typeof document.text !== "string"
    )
      throw new Error(
        "JSON document " +
          (index + 1) +
          " needs text values for title and text.",
      );
    return {
      title: document.title,
      text: document.text,
      source: { file, record: index + 1 },
    };
  });
}

export function validateFileSize(file: string, bytes: number) {
  const json = /\.json$/i.test(file);
  if (bytes > (json ? MAX_JSON_BYTES : MAX_FILE_BYTES))
    throw new Error(
      json
        ? "Choose a JSON file of 8 MiB or smaller."
        : "Choose a file of 256 KiB or smaller.",
    );
}

export function parseWorkspaceFile(
  file: string,
  bytes: ArrayBuffer,
): DocumentDraft[] {
  validateFileSize(file, bytes.byteLength);
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("Save this file with UTF-8 encoding before importing.");
  }
  if (text.includes("\0")) throw new Error("Choose a UTF-8 text file.");
  let documents: DocumentDraft[];
  if (/\.txt$/i.test(file))
    documents = [{ title: file.slice(0, -4), text, source: { file } }];
  else if (/\.csv$/i.test(file)) documents = parseCsv(text, file);
  else if (/\.json$/i.test(file)) documents = parseJson(text, file);
  else throw new Error("Choose a TXT, CSV or JSON file.");
  if (!documents.length)
    throw new Error("There are no documents in this file.");
  return documents.map(validateDraft);
}
