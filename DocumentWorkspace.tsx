import { SAMPLE_ADVERTS } from "./workspaceSamples";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Download, FileText, FolderOpen, Plus } from "lucide-react";
import {
  analyseDocument,
  compareDocuments,
  reportCsv,
  reportJson,
  skillFrequency,
  type Analysis,
  type Finding,
  type FindingKind,
} from "./workspaceAnalysis";
import {
  MAX_DOCUMENT_LENGTH,
  MAX_DOCUMENTS,
  MAX_TITLE_LENGTH,
  parseWorkspaceFile,
  validateDraft,
  validateFileSize,
  type DocumentDraft,
  type WorkspaceDocument,
} from "./workspaceImport";
import { loadDocuments, writeDocuments } from "./workspaceStore";

const GROUPS: FindingKind[] = ["Salary", "Location", "Technology"];
const PAGE_SIZE = 10;
type View = "Inspect" | "Compare" | "Skills";
type Choice = { document: string; finding: Finding } | null;
type Editor = { id?: string; draft: DocumentDraft } | null;

export default function DocumentWorkspace({ learn }: { learn: () => void }) {
  const [documents, setDocuments] = useState<WorkspaceDocument[]>([]);
  const [storage, setStorage] = useState<"loading" | "local" | "session">(
    "loading",
  );
  const [view, setView] = useState<View>("Inspect");
  const [active, select] = useState("");
  const [choice, setChoice] = useState<Choice>(null);
  const [editor, setEditor] = useState<Editor>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ text: "", error: false });
  const locked = useRef(false);
  useEffect(() => {
    let mounted = true;
    loadDocuments()
      .then((saved) => {
        if (!mounted) return;
        setDocuments(saved);
        select(saved[0]?.id ?? "");
        setStorage("local");
      })
      .catch(() => {
        if (mounted) setStorage("session");
      });
    return () => {
      mounted = false;
    };
  }, []);
  const analyses = useMemo(
    () =>
      documents.map((document) => ({
        document,
        findings: analyseDocument(document.text),
      })),
    [documents],
  );
  const current =
    analyses.find((entry) => entry.document.id === active) ?? analyses[0];

  async function process(action: () => Promise<void>) {
    if (locked.current || storage === "loading") return;
    locked.current = true;
    setBusy(true);
    setStatus({ text: "", error: false });
    try {
      await action();
    } catch (error) {
      setStatus({
        text:
          error instanceof Error
            ? error.message
            : "The browser could not save the change. Try again or export a backup.",
        error: true,
      });
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  async function add(drafts: DocumentDraft[]) {
    if (drafts.length + documents.length > MAX_DOCUMENTS)
      throw new Error(
        "The library holds up to 12 documents. Remove one before adding more.",
      );
    const batch = drafts.map((draft) => ({
      ...validateDraft(draft),
      id: crypto.randomUUID(),
    }));
    if (storage === "local") await writeDocuments(batch, "add");
    setDocuments((previous) => [...previous, ...batch]);
    select(batch[0].id);
    setView("Inspect");
    setChoice(null);
    setStatus({
      text:
        batch.length === 1
          ? "Added 1 document."
          : "Added " + batch.length + " documents.",
      error: false,
    });
  }
  function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    void process(async () => {
      validateFileSize(file.name, file.size);
      await add(parseWorkspaceFile(file.name, await file.arrayBuffer()));
    });
  }
  function saveEditor(event: FormEvent) {
    event.preventDefault();
    if (!editor) return;
    void process(async () => {
      if (editor.id) {
        const next = { ...validateDraft(editor.draft), id: editor.id };
        if (storage === "local") await writeDocuments([next], "update");
        setDocuments((previous) =>
          previous.map((document) =>
            document.id === next.id ? next : document,
          ),
        );
        setChoice(null);
        setStatus({
          text: "Updated the document and its findings.",
          error: false,
        });
      } else await add([editor.draft]);
      setEditor(null);
    });
  }
  function remove(document: WorkspaceDocument) {
    if (!window.confirm("Remove “" + document.title + "” from this workspace?"))
      return;
    void process(async () => {
      if (storage === "local") await writeDocuments([document], "remove");
      const next = documents.filter((item) => item.id !== document.id);
      setDocuments(next);
      select(next[0]?.id ?? "");
      setChoice(null);
      setEditor(null);
      setStatus({ text: "Removed the document.", error: false });
      if (!next.length) setView("Inspect");
    });
  }
  function inspect(id: string, finding?: Finding) {
    select(id);
    setChoice(finding ? { document: id, finding } : null);
    setEditor(null);
    setView("Inspect");
  }
  function download(format: "csv" | "json") {
    const content =
      format === "csv" ? reportCsv(analyses) : reportJson(analyses);
    const url = URL.createObjectURL(
      new Blob([content], {
        type: format === "csv" ? "text/csv;charset=utf-8" : "application/json",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "babel-document-report." + format;
    window.document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }

  return (
    <div className="document-workspace">
      <p className="workspace-intro">
        Review job descriptions and other authorised text. Inspect each finding
        against the document that supplied it.
      </p>
      <div className="workspace-toolbar">
        <div className="row">
          <button
            className="primary"
            disabled={
              busy ||
              storage === "loading" ||
              !!editor ||
              documents.length >= MAX_DOCUMENTS
            }
            onClick={() => {
              setEditor({ draft: { title: "", text: "" } });
              setView("Inspect");
            }}
          >
            <Plus /> Add pasted text
          </button>
          <label className="workspace-upload">
            <FolderOpen /> Import file
            <input
              type="file"
              aria-label="Import file · TXT, CSV or JSON"
              accept=".txt,.csv,.json,text/plain,text/csv,application/json"
              disabled={
                busy ||
                storage === "loading" ||
                !!editor ||
                documents.length >= MAX_DOCUMENTS
              }
              onChange={importFile}
            />
          </label>
          <button onClick={learn}>Open Python lessons</button>
        </div>
        <p className="fine">
          TXT, CSV or JSON · {documents.length} of {MAX_DOCUMENTS} documents ·{" "}
          {storage === "loading"
            ? "Opening library"
            : storage === "local"
              ? "Saved on this device"
              : "Session only · storage unavailable"}
        </p>
        {status.text && (
          <p
            className={status.error ? "warning" : "workspace-status"}
            role={status.error ? "alert" : "status"}
          >
            {status.text}
          </p>
        )}
      </div>
      <div className="workspace-layout">
        <div
          className="workspace-library"
          role="region"
          aria-label="Local documents"
        >
          <h2>Documents</h2>
          {documents.length > 0 ? (
            <div className="workspace-document-list">
              {documents.map((document) => (
                <button
                  key={document.id}
                  aria-pressed={
                    current?.document.id === document.id && view === "Inspect"
                  }
                  disabled={!!editor || busy}
                  onClick={() => inspect(document.id)}
                >
                  <FileText />
                  {document.title}
                </button>
              ))}
            </div>
          ) : (
            <p>Your library is empty.</p>
          )}
          <button
            disabled={
              busy ||
              storage === "loading" ||
              !!editor ||
              documents.length >= MAX_DOCUMENTS
            }
            onClick={() =>
              void process(async () => {
                const missing = SAMPLE_ADVERTS.filter(
                  (sample) =>
                    !documents.some(
                      (document) =>
                        document.title === sample.title &&
                        document.text === sample.text,
                    ),
                );
                if (missing.length) await add(missing);
                else
                  setStatus({
                    text: "The examples are already in the library.",
                    error: false,
                  });
              })
            }
          >
            Load fictional adverts
          </button>
          <details>
            <summary>File formats and privacy</summary>
            <p>
              CSV uses title and text headers. JSON uses an array of objects
              with title and text strings or a documents array. Each row becomes
              its own document.
            </p>
            <p>
              Use UTF-8. TXT and CSV files can be up to 256 KiB, and JSON files
              up to 8 MiB to allow for full reports. Each document supports up
              to 12,000 UTF-16 units. Progress backups and offline app assets
              exclude documents. JSON reports include full sources.
            </p>
          </details>
        </div>
        <div className="workspace-content">
          <div
            className="workspace-tabs row"
            role="group"
            aria-label="Workspace view"
          >
            {(["Inspect", "Compare", "Skills"] as View[]).map((tab) => (
              <button
                key={tab}
                aria-pressed={tab === view}
                disabled={
                  !!editor ||
                  !documents.length ||
                  (tab === "Compare" && documents.length < 2)
                }
                onClick={() => setView(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          {editor ? (
            <section className="workspace-panel">
              <h2>{editor.id ? "Edit document" : "Paste a document"}</h2>
              <form onSubmit={saveEditor}>
                <label htmlFor="workspace-title">Document title</label>
                <input
                  id="workspace-title"
                  value={editor.draft.title}
                  maxLength={MAX_TITLE_LENGTH}
                  onChange={(e) =>
                    setEditor({
                      ...editor,
                      draft: { ...editor.draft, title: e.target.value },
                    })
                  }
                />
                <label htmlFor="workspace-text">Original text</label>
                <textarea
                  id="workspace-text"
                  value={editor.draft.text}
                  maxLength={MAX_DOCUMENT_LENGTH}
                  onChange={(e) =>
                    setEditor({
                      ...editor,
                      draft: { ...editor.draft, text: e.target.value },
                    })
                  }
                />
                <div className="row">
                  <button className="primary" type="submit" disabled={busy}>
                    Save document
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setEditor(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          ) : current ? (
            <>
              {view === "Inspect" && (
                <Inspector
                  key={current.document.id}
                  analysis={current}
                  choice={choice}
                  setChoice={setChoice}
                  edit={() =>
                    setEditor({
                      id: current.document.id,
                      draft: current.document,
                    })
                  }
                  remove={() => remove(current.document)}
                  busy={busy}
                />
              )}
              {view === "Compare" && (
                <Comparison analyses={analyses} inspect={inspect} />
              )}
              {view === "Skills" && (
                <Frequencies analyses={analyses} inspect={inspect} />
              )}
            </>
          ) : (
            <section className="workspace-panel">
              <h2>Start with one document</h2>
              <p>
                Paste text, import a file or load the fictional adverts. Add a
                second document to compare locations, pay and tracked skills.
              </p>
            </section>
          )}
          {documents.length > 0 && !editor && (
            <div className="workspace-export">
              <p className="fine">
                Export the whole library. CSV lists findings and source ranges.
                JSON includes the original documents.
              </p>
              <div className="row">
                <button onClick={() => download("csv")}>
                  <Download /> Export CSV report
                </button>
                <button onClick={() => download("json")}>
                  <Download /> Export JSON report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Inspector({
  analysis,
  choice,
  setChoice,
  edit,
  remove,
  busy,
}: {
  analysis: Analysis;
  choice: Choice;
  setChoice: (choice: Choice) => void;
  edit: () => void;
  remove: () => void;
  busy: boolean;
}) {
  const { document, findings } = analysis;
  const [filter, setFilter] = useState<FindingKind | "All">("All");
  const [page, setPage] = useState(0);
  const active = choice?.document === document.id ? choice.finding : null;
  const items =
    filter === "All"
      ? findings
      : findings.filter((finding) => finding.kind === filter);
  const start = Math.min(
    page * PAGE_SIZE,
    Math.max(0, Math.ceil(items.length / PAGE_SIZE) - 1) * PAGE_SIZE,
  );
  const points = Array.from(document.text);
  const source = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const region = source.current;
    const mark = region?.querySelector("mark");
    if (region && mark)
      region.scrollTop +=
        mark.getBoundingClientRect().top -
        region.getBoundingClientRect().top -
        region.clientHeight / 3;
  }, [active]);
  function viewGroup(kind: FindingKind | "All") {
    setPage(0);
    setFilter(kind);
  }
  return (
    <section className="workspace-panel">
      <h2>{document.title}</h2>
      {document.source && (
        <p className="fine">
          Imported from · {document.source.file}
          {document.source.record && " · record " + document.source.record}
        </p>
      )}
      <div className="row">
        <button disabled={busy} onClick={edit}>
          Edit document
        </button>
        <button disabled={busy} onClick={remove}>
          Remove document
        </button>
      </div>
      <div className="workspace-fact-bar">
        {GROUPS.map((kind) => (
          <div key={kind}>
            <strong>{kind}</strong>
            <span>
              {findings.filter((f) => f.kind === kind).length || "Not found"}
            </span>
          </div>
        ))}
      </div>
      <div className="row workspace-filters">
        {(["All", ...GROUPS] as const).map((kind) => (
          <button
            key={kind}
            aria-pressed={filter === kind}
            onClick={() => viewGroup(kind)}
          >
            {kind}
          </button>
        ))}
      </div>
      <p className="fine">
        Select a finding to highlight its source. The rules look for explicit
        pay and location cues and a fixed list of technology names.
      </p>
      {items.length ? (
        <>
          <div className="workspace-findings">
            {items.slice(start, start + PAGE_SIZE).map((finding) => (
              <div key={finding.kind + "-" + finding.start}>
                <button
                  aria-pressed={active === finding}
                  onClick={() => setChoice({ document: document.id, finding })}
                >
                  <small>{finding.kind}</small>
                  <span>{finding.value}</span>
                </button>
                {active === finding && (
                  <button
                    className="workspace-source-link"
                    onClick={() => source.current?.focus()}
                  >
                    View highlighted source
                  </button>
                )}
              </div>
            ))}
          </div>
          {items.length > PAGE_SIZE && (
            <div className="row workspace-pager">
              <button
                disabled={start === 0}
                onClick={() => setPage(start / PAGE_SIZE - 1)}
              >
                Previous findings
              </button>
              <span>
                {start + 1}–{Math.min(start + PAGE_SIZE, items.length)} of{" "}
                {items.length}
              </span>
              <button
                disabled={start + PAGE_SIZE >= items.length}
                onClick={() => setPage(start / PAGE_SIZE + 1)}
              >
                Next findings
              </button>
            </div>
          )}
        </>
      ) : (
        <p>
          No {filter === "All" ? "" : filter.toLowerCase() + " "}findings in
          this document.
        </p>
      )}
      <h3>Original text</h3>
      {active && (
        <p className="workspace-source-note" role="status">
          {active.kind} · {active.start}–{active.end} · Unicode code points, end
          excluded.
        </p>
      )}
      <div
        ref={source}
        className="workspace-source"
        role="region"
        tabIndex={0}
        aria-label="Original source text"
      >
        {active ? (
          <>
            {points.slice(0, active.start).join("")}
            <mark>{active.quote}</mark>
            {points.slice(active.end).join("")}
          </>
        ) : (
          document.text
        )}
      </div>
    </section>
  );
}

function Comparison({
  analyses,
  inspect,
}: {
  analyses: Analysis[];
  inspect: (id: string, finding?: Finding) => void;
}) {
  const [left, setLeft] = useState(analyses[0].document.id),
    [right, setRight] = useState(analyses[1].document.id);
  const a = analyses.find((entry) => entry.document.id === left) ?? analyses[0];
  const b =
    analyses.find((entry) => entry.document.id === right) ?? analyses[1];
  const comparison = compareDocuments(a, b);
  function options() {
    return analyses.map(({ document }) => (
      <option value={document.id} key={document.id}>
        {document.title}
      </option>
    ));
  }
  return (
    <section className="workspace-panel">
      <h2>Compare source documents</h2>
      <div className="workspace-compare">
        <div>
          <label htmlFor="compare-left">Document A</label>
          <select
            id="compare-left"
            value={left}
            onChange={(e) => setLeft(e.target.value)}
          >
            {options()}
          </select>
        </div>
        <div>
          <label htmlFor="compare-right">Document B</label>
          <select
            id="compare-right"
            value={right}
            onChange={(e) => setRight(e.target.value)}
          >
            {options()}
          </select>
        </div>
      </div>
      {a.document.id === b.document.id ? (
        <p>Choose two different documents.</p>
      ) : (
        <>
          <p className="workspace-compare-score">
            Word-count similarity ·{" "}
            <strong>
              {comparison.similarity === null
                ? "Undefined"
                : comparison.similarity.toFixed(3)}
            </strong>
          </p>
          <p className="fine">
            Cosine on lowercase ASCII word counts measures shared vocabulary.
            Check the original wording for meaning.
          </p>
          <dl className="workspace-sets">
            <dt>Shared technologies</dt>
            <dd>{comparison.shared.join(", ") || "None tracked in both"}</dd>
            <dt>Only in A</dt>
            <dd>{comparison.onlyA.join(", ") || "None"}</dd>
            <dt>Only in B</dt>
            <dd>{comparison.onlyB.join(", ") || "None"}</dd>
          </dl>
          <div className="workspace-compare">
            {[a, b].map(({ document, findings }, index) => (
              <div key={document.id} className="workspace-compare-source">
                <h3>Document {index === 0 ? "A" : "B"}</h3>
                <p>{document.title}</p>
                {GROUPS.slice(0, 2).map((kind) => {
                  const items = findings.filter(
                    (finding) => finding.kind === kind,
                  );
                  return (
                    <div key={kind}>
                      <label>{kind}</label>
                      {items.length ? (
                        items.map((finding) => (
                          <button
                            key={finding.start}
                            onClick={() => inspect(document.id, finding)}
                          >
                            {finding.value}
                          </button>
                        ))
                      ) : (
                        <p>Not found</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Frequencies({
  analyses,
  inspect,
}: {
  analyses: Analysis[];
  inspect: (id: string, finding?: Finding) => void;
}) {
  const skills = skillFrequency(analyses);
  const [selected, select] = useState("");
  const term = skills.some((entry) => entry.skill === selected)
    ? selected
    : skills[0]?.skill;
  return (
    <section className="workspace-panel">
      <h2>Technology frequency</h2>
      <p>
        Mentions count repeated appearances. The document count includes each
        source once per technology.
      </p>
      {term ? (
        <>
          <table className="workspace-table">
            <caption>Tracked technologies across the library</caption>
            <thead>
              <tr>
                <th scope="col">Technology</th>
                <th scope="col">Mentions</th>
                <th scope="col">Documents</th>
              </tr>
            </thead>
            <tbody>
              {skills.map(({ skill, mentions, documents }) => (
                <tr key={skill}>
                  <th scope="row">
                    <button
                      aria-pressed={term === skill}
                      onClick={() => select(skill)}
                    >
                      {skill}
                    </button>
                  </th>
                  <td>{mentions}</td>
                  <td>{documents}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Sources that mention {term}</h3>
          <div className="workspace-findings">
            {analyses.map(({ document, findings }) => {
              const evidence = findings.find(
                (finding) =>
                  finding.kind === "Technology" && finding.value === term,
              );
              return evidence ? (
                <button
                  key={document.id}
                  onClick={() => inspect(document.id, evidence)}
                >
                  {document.title}
                </button>
              ) : null;
            })}
          </div>
        </>
      ) : (
        <p>There are no tracked technology mentions yet.</p>
      )}
    </section>
  );
}
