import { useState } from "react";
import { SAMPLE_ADVERTS } from "./workspaceSamples";
import { parseWorkspaceFile } from "./workspaceImport";
import { analyseDocument, reportCsv } from "./workspaceAnalysis";

export default function WorkspaceLesson({
  i,
  open,
}: {
  i: number;
  open: () => void;
}) {
  const stage = i - 68;
  const [text, edit] = useState(
    () =>
      [
        'title,text\nEngineer,"Python, SQL"',
        '{"documents":[{"title":"Example","text":"SQL"}]}',
        SAMPLE_ADVERTS[0].text,
        "=SUM(A1:A2)",
      ][stage],
  );
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  function inspect() {
    try {
      if (stage < 2) {
        const data = new TextEncoder().encode(text);
        const result = parseWorkspaceFile(
          stage === 0 ? "example.csv" : "example.json",
          data.buffer,
        );
        setResult(
          JSON.stringify(
            result.map(({ title, text }) => ({ title, text })),
            null,
            2,
          ),
        );
      } else if (stage === 2) {
        setResult(JSON.stringify(analyseDocument(text).slice(0, 8), null, 2));
      } else {
        setResult(
          reportCsv([
            { document: { id: "sample", text: "", title: text }, findings: [] },
          ]),
        );
      }
      setError("");
    } catch (error) {
      setResult("");
      setError(
        error instanceof Error ? error.message : "Check the input format.",
      );
    }
  }

  return (
    <section>
      <header>Try the browser rule</header>
      <label htmlFor="document-lesson-input">
        {
          ["CSV source", "JSON source", "Source text", "Spreadsheet title"][
            stage
          ]
        }
      </label>
      <textarea
        id="document-lesson-input"
        value={text}
        maxLength={400}
        onChange={(event) => {
          edit(event.target.value);
          setResult("");
          setError("");
        }}
      />
      <div className="row">
        <button className="primary" onClick={inspect}>
          Inspect result
        </button>
        <button onClick={open}>Open Document Workspace</button>
      </div>
      {result && <pre aria-live="polite">{result}</pre>}
      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
      <p className="fine">
        The browser runs the workspace rule locally. The stepper shows the fixed
        Python example.
      </p>
    </section>
  );
}
