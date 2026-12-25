import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import {
  analyseDocument,
  compareDocuments,
  reportCsv,
  reportJson,
  skillFrequency,
} from "../workspaceAnalysis";
import {
  MAX_DOCUMENTS,
  MAX_DOCUMENT_LENGTH,
  MAX_FILE_BYTES,
  MAX_JSON_BYTES,
  parseWorkspaceFile,
} from "../workspaceImport";
import { SAMPLE_ADVERTS } from "../workspaceSamples";

const bytes = (source: string) => new TextEncoder().encode(source).buffer;
const fileField = "Import file · TXT, CSV or JSON";

test("import preserves quoted CSV text and rejects malformed or oversized files", () => {
  const csv =
    '\ufefftitle,text,extra\r\n"Pilot, Lead","SQL\r\nShe said ""hello""",ignored\r\n';
  expect(parseWorkspaceFile("adverts.csv", bytes(csv))).toEqual([
    {
      title: "Pilot, Lead",
      text: 'SQL\r\nShe said "hello"',
      source: { file: "adverts.csv", record: 2 },
    },
  ]);
  expect(parseWorkspaceFile("note.txt", bytes("  ✨ SQL \r\n"))[0].text).toBe(
    "  ✨ SQL \r\n",
  );
  expect(
    parseWorkspaceFile(
      "notes.json",
      bytes('{"documents":[{"title":"Robot","text":"Python"}]}'),
    )[0].title,
  ).toBe("Robot");
  expect(() =>
    parseWorkspaceFile("bad.csv", bytes('title,text\n"broken,Python')),
  ).toThrow("quoted CSV");
  expect(() =>
    parseWorkspaceFile("bad.csv", bytes("title,text\na,b,c")),
  ).toThrow("same number");
  expect(() =>
    parseWorkspaceFile("bad.csv", bytes("title,text,title\na,b,c")),
  ).toThrow("unique columns");
  expect(() =>
    parseWorkspaceFile(
      "bad.json",
      bytes('{"documents":[{"title":"a","text":3}]}'),
    ),
  ).toThrow("text values");
  expect(() => parseWorkspaceFile("bad.json", bytes("{"))).toThrow(
    "valid JSON",
  );
  expect(() =>
    parseWorkspaceFile("note.txt", new Uint8Array([0xff, 0xfe]).buffer),
  ).toThrow("UTF-8");
  expect(() =>
    parseWorkspaceFile("large.txt", new ArrayBuffer(MAX_FILE_BYTES + 1)),
  ).toThrow("256 KiB");
  expect(() =>
    parseWorkspaceFile("large.json", new ArrayBuffer(MAX_JSON_BYTES + 1)),
  ).toThrow("8 MiB");
  expect(() => parseWorkspaceFile("x.pdf", bytes("hello"))).toThrow(
    "TXT, CSV or JSON",
  );
  const many = Array.from({ length: 13 }, () => ({ title: "x", text: "y" }));
  expect(() =>
    parseWorkspaceFile("many.json", bytes(JSON.stringify(many))),
  ).toThrow("12 documents");
});

test("salary, location and technology findings have exact source evidence", () => {
  const text =
    "🚀 Job advert\nSalary: £52,000–£62,000 per year\nLocation: Bristol, UK\nEquipment budget £1,500.\nUses Postgres, PostgreSQL, C++, Node.js, SQL and NoSQL. Pythonistas use Python.";
  const hits = analyseDocument(text);
  expect(hits.map(({ kind, value }) => [kind, value])).toEqual([
    ["Salary", "£52,000–£62,000 per year"],
    ["Location", "Bristol, UK"],
    ["Technology", "PostgreSQL"],
    ["Technology", "PostgreSQL"],
    ["Technology", "C++"],
    ["Technology", "Node.js"],
    ["Technology", "SQL"],
    ["Technology", "Python"],
  ]);
  for (const hit of hits)
    expect(Array.from(text).slice(hit.start, hit.end).join("")).toBe(hit.quote);
  expect(
    analyseDocument(
      "Equipment budget: £10,000.\nSalary: competitive\nLocation: TBD",
    ),
  ).toEqual([]);
  expect(analyseDocument("Salary: £10,0000; pay discussion.")).toEqual([]);
  expect(analyseDocument("Salary: €80,000.125")).toEqual([]);
  expect(analyseDocument("ſQL and Python_3")).toEqual([]);
  expect(
    analyseDocument("Hourly rate: USD 45.50 per hour").map((hit) => hit.value),
  ).toEqual(["USD 45.50 per hour"]);
});

test("comparison counts documents once and spreadsheet export neutralises formula-like values", () => {
  const analyses = [
    {
      document: {
        ...SAMPLE_ADVERTS[0],
        id: "a",
        title: '\u200b=HYPERLINK("url")',
      },
      findings: analyseDocument(SAMPLE_ADVERTS[0].text),
    },
    {
      document: { ...SAMPLE_ADVERTS[1], id: "b" },
      findings: analyseDocument(SAMPLE_ADVERTS[1].text),
    },
    {
      document: { id: "c", title: "@sum", text: "Nothing specific" },
      findings: [],
    },
  ];
  expect(
    skillFrequency(analyses).find((row) => row.skill === "Python"),
  ).toEqual({ skill: "Python", mentions: 3, documents: 2 });
  expect(compareDocuments(analyses[0], analyses[1]).shared).toEqual(
    expect.arrayContaining(["PostgreSQL", "Python", "SQL"]),
  );
  const csv = reportCsv(analyses);
  expect(csv).toContain('"\'\u200b=HYPERLINK(""url"")"');
  expect(csv).toContain('"c","\'@sum","","","","","","",""\r\n');
  const json = reportJson(analyses);
  expect(JSON.parse(json).documents[0].text).toBe(SAMPLE_ADVERTS[0].text);
  expect(parseWorkspaceFile("backup.json", bytes(json))).toHaveLength(3);
  const text = "C# ".repeat(MAX_DOCUMENT_LENGTH / 3);
  const denseFindings = analyseDocument(text);
  const library = Array.from({ length: MAX_DOCUMENTS }, (_, index) => ({
    document: { id: String(index), title: "Dense example " + index, text },
    findings: denseFindings,
  }));
  const backup = bytes(reportJson(library));
  expect(backup.byteLength).toBeGreaterThan(MAX_FILE_BYTES);
  expect(
    parseWorkspaceFile("backup.json", backup).map((doc) => doc.text),
  ).toEqual(library.map(({ document }) => document.text));
});

test("inspect evidence, compare, export and reopen a local library offline", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Document Workspace", exact: true })
    .tap();
  await page
    .getByRole("button", { name: "Load fictional adverts", exact: true })
    .tap();
  const workspace = page.locator(".document-workspace");
  await expect(workspace.getByRole("status")).toHaveText("Added 3 documents.");
  await workspace.getByRole("button", { name: /Salary.*52,000/ }).tap();
  await expect(workspace.locator(".workspace-source mark")).toHaveText(
    "Salary: £52,000–£62,000 per year",
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  for (const width of [375, 390, 430, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if (
      process.env.SHOTS &&
      browserName === "chromium" &&
      [375, 820, 1440].includes(width)
    )
      await page.screenshot({
        path: "docs/m11-" + width + ".png",
        fullPage: true,
      });
    if ([375, 1440].includes(width))
      expect
        .soft(
          (await new AxeBuilder({ page }).analyze()).violations.map((v) => [
            v.id,
            v.nodes.map((n) => n.target),
          ]),
        )
        .toEqual([]);
  }
  await workspace
    .getByRole("button", { name: "View highlighted source" })
    .tap();
  await expect(
    workspace.getByRole("region", { name: "Original source text" }),
  ).toBeFocused();
  await workspace.getByRole("button", { name: "Compare", exact: true }).tap();
  await expect(workspace.locator(".workspace-sets")).toContainText(
    "PostgreSQL",
  );
  await workspace.getByRole("button", { name: "Skills", exact: true }).tap();
  await workspace.getByRole("button", { name: "Python", exact: true }).tap();
  await expect(
    workspace.getByRole("row", { name: "Python 4 3" }),
  ).toBeVisible();
  await workspace
    .getByRole("button", { name: "Add pasted text", exact: true })
    .tap();
  await workspace.getByLabel("Document title").fill("Onboard checklist");
  await workspace
    .getByLabel("Original text", { exact: true })
    .fill("🚀\nLocation: Cambridge\nSalary: £72k\nPython");
  await workspace
    .getByRole("button", { name: "Save document", exact: true })
    .tap();
  await expect(
    workspace.getByRole("heading", { name: "Onboard checklist" }),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await workspace.getByRole("button", { name: "Export JSON report" }).tap();
  const output = await download;
  expect(output.suggestedFilename()).toBe("babel-document-report.json");
  const report = JSON.parse(await readFile(await output.path(), "utf-8"));
  const saved = report.documents.find(
    ({ title }: { title: string }) => title === "Onboard checklist",
  );
  expect(saved.text).toBe("🚀\nLocation: Cambridge\nSalary: £72k\nPython");
  expect(saved.findings).toContainEqual({
    kind: "Location",
    value: "Cambridge",
    quote: "Location: Cambridge",
    start: 2,
    end: 21,
  });
  const csvDownload = page.waitForEvent("download");
  await workspace.getByRole("button", { name: "Export CSV report" }).tap();
  const csv = await csvDownload;
  expect(csv.suggestedFilename()).toBe("babel-document-report.csv");
  expect(await readFile(await csv.path(), "utf-8")).toContain(
    '"Location","Cambridge","Location: Cambridge","2","21"',
  );
  await workspace.getByRole("button", { name: "Edit document" }).tap();
  await workspace
    .getByLabel("Original text", { exact: true })
    .fill("🚀\nLocation: Cambridge\nSalary: £75k\nPython");
  await workspace.getByRole("button", { name: "Save document" }).tap();
  await expect(workspace.locator(".workspace-source")).toContainText(
    "Salary: £75k",
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await page
    .getByRole("button", { name: "Document Workspace", exact: true })
    .tap();
  await workspace
    .getByRole("button", { name: "Onboard checklist", exact: true })
    .tap();
  await expect(workspace.locator(".workspace-source")).toContainText(
    "Salary: £75k",
  );
  page.once("dialog", (dialog) => dialog.accept());
  await workspace
    .getByRole("button", { name: "Remove document", exact: true })
    .tap();
  await expect(
    workspace.getByRole("button", { name: "Onboard checklist", exact: true }),
  ).toHaveCount(0);
});

test("offline first workspace visit can import all formats and practise with the original lessons", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page
    .getByRole("button", { name: "Document Workspace", exact: true })
    .tap();
  const workspace = page.locator(".document-workspace");
  const file = workspace.getByLabel(fileField, { exact: true });
  await expect(file).toBeEnabled();
  await file.setInputFiles({
    name: "brief.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Salary: £40,000\nLocation: Glasgow\nSQL"),
  });
  await expect(
    workspace.getByRole("heading", { name: "brief", exact: true }),
  ).toBeVisible();
  await file.setInputFiles({
    name: "roles.csv",
    mimeType: "text/csv",
    buffer: Buffer.from('title,text\n"Lab, UK","Location: Bath\nJavaScript"'),
  });
  await expect(
    workspace.getByRole("heading", { name: "Lab, UK" }),
  ).toBeVisible();
  await file.setInputFiles({
    name: "roles.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify([{ title: "Example", text: "Location: York\nDocker" }]),
    ),
  });
  await expect(
    workspace.getByRole("heading", { name: "Example", exact: true }),
  ).toBeVisible();
  await file.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{"),
  });
  await expect(workspace.getByRole("alert")).toContainText("valid JSON");
  await expect(
    workspace.getByRole("heading", { name: "Example", exact: true }),
  ).toBeVisible();
  await workspace.getByRole("button", { name: "Open Python lessons" }).tap();
  await expect(
    page.getByRole("heading", {
      name: "Read a row without breaking its fields",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Implement", exact: true }).tap();
  await page.getByLabel("Your answer").fill('result = row["title"]');
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
});
