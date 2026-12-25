import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { parse } from "../lessons";
import { taskById } from "../academyProgress";

async function openAcademy(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Challenges", exact: true }).tap();
  await expect(
    page.getByRole("heading", { name: "Independent Engineering Academy" }),
  ).toBeVisible();
}

const check = (page: Page) => page.locator(".academy-editor [role=status]");
const run = (page: Page) =>
  page.getByRole("button", { name: "Run checks" }).tap();
const editor = (page: Page) => page.getByLabel("Your Python function");

test("version 1 preserves lesson history and version 2 validates assessment history", () => {
  const original = { lesson: 69, kind: "Repair", pass: false, time: 100 };
  const migrated = parse(
    JSON.stringify({ version: 1, lesson: 69, events: [original] }),
  );
  expect(migrated.version).toBe(2);
  expect(migrated.lesson).toBe(69);
  expect(migrated.events).toEqual([original]);
  expect(migrated.academy.events).toEqual([]);
  expect(parse(JSON.stringify(migrated))).toEqual(migrated);
  const task = "spans-implement";
  const events = [
    { task, kind: "Hint", time: 101 },
    { task, kind: "Attempt", time: 102, assisted: false, pass: true },
  ];
  expect(() =>
    parse(
      JSON.stringify({ ...migrated, academy: { task, resume: true, events } }),
    ),
  ).toThrow();
});

test("check real Python on sample and additional cases across mobile layouts", async ({
  page,
  browserName,
}) => {
  const pythonRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/python/"))
      pythonRequests.push(request.url());
  });
  await openAcademy(page);
  await page.getByLabel("Python exercise").selectOption("words-debug");
  expect(pythonRequests).toEqual([]);
  await expect(page.getByRole("button", { name: "Run checks" })).toBeDisabled();
  await page.getByRole("button", { name: "Enable Python", exact: true }).tap();
  await expect(page.getByText(/CPython 3\.12\.7/)).toBeVisible({
    timeout: 45_000,
  });
  await run(page);
  await expect(check(page)).toContainText("of 5 cases passed.");
  await expect(
    page.getByText("Check again", { exact: true }).first(),
  ).toBeVisible();
  await editor(page).fill(taskById("words-debug")!.solution);
  await run(page);
  await expect(check(page)).toContainText("Tested diagnosis recorded.");

  await page.getByLabel("Python exercise").selectOption("words-implement");
  await expect(editor(page)).toHaveValue("");
  await editor(page).fill(
    "def solve(text):\n    return {'scan': 2, 'turn': 1}",
  );
  await run(page);
  await expect(check(page)).toContainText("1 of 4 cases passed.");
  await editor(page).fill(
    "def solve(text):\n    words = text.lower().split()\n    counts = {}\n    for item in words:\n        counts[item] = words.count(item)\n    return counts",
  );
  await run(page);
  await expect(check(page)).toContainText(
    "Independent implementation recorded.",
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
        path: "docs/m12-" + width + ".png",
        fullPage: true,
      });
    if ([375, 1440].includes(width))
      expect
        .soft(
          (await new AxeBuilder({ page }).analyze()).violations.map(
            (v) => v.id,
          ),
        )
        .toEqual([]);
  }
  await page.getByRole("button", { name: "Show hint", exact: true }).tap();
  await expect(check(page)).toContainText(
    "Independent implementation recorded.",
  );
  await run(page);
  await expect(check(page)).toContainText("Assisted attempt recorded.");
  await page
    .getByRole("button", { name: "Learning Progress", exact: true })
    .tap();
  const history = page
    .locator("details")
    .filter({ has: page.getByText(/Count inconsistent commands · 6/) });
  await history.locator("summary").tap();
  await expect(history).toContainText("Assisted · Passed");
  await expect(history).toContainText("Implement · Try again");
});

test("restore offline Python and support history, then import a legacy backup", async ({
  page,
  context,
}) => {
  test.setTimeout(150_000);
  await openAcademy(page);
  await page.getByLabel("Python exercise").selectOption("spans-transfer");
  await page.getByRole("button", { name: "Show hint", exact: true }).tap();
  await page.getByRole("button", { name: "Enable Python", exact: true }).tap();
  await expect(page.getByText(/CPython 3\.12\.7/)).toBeVisible({
    timeout: 45_000,
  });
  const solution = taskById("spans-transfer")!.solution;
  await editor(page).fill(solution);
  await page.getByRole("button", { name: "Save Python for offline use" }).tap();
  await expect(page.getByText(/Python is saved for offline use/)).toBeVisible({
    timeout: 30_000,
  });
  await page.evaluate(() =>
    navigator.serviceWorker.ready.then(() => undefined),
  );
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Find the latest sensor alert" }),
  ).toBeVisible();
  await expect(editor(page)).toHaveValue("");
  await expect(
    page.getByText("Assisted practice for this exercise."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start saved Python" }).tap();
  await expect(page.getByText(/CPython 3\.12\.7/)).toBeVisible({
    timeout: 45_000,
  });
  await editor(page).fill(solution);
  await run(page);
  await expect(check(page)).toContainText("Assisted attempt recorded.");
  await page.getByLabel("Python exercise").selectOption("words-transfer");
  await editor(page).fill(taskById("words-transfer")!.solution);
  await run(page);
  await expect(check(page)).toContainText("Independent transfer recorded.");
  await page.getByRole("button", { name: "Remove offline copy" }).tap();
  await expect(
    page.getByText("The offline Python copy was removed."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Settings", exact: true }).tap();
  const href = await page
    .getByRole("link", { name: "Export progress" })
    .getAttribute("href");
  const backup = decodeURIComponent(href!.split(",")[1]);
  expect(backup).not.toContain("def solve(");
  expect(parse(backup).academy.events).toEqual([
    expect.objectContaining({ task: "spans-transfer", kind: "Hint" }),
    expect.objectContaining({
      task: "spans-transfer",
      kind: "Attempt",
      assisted: true,
      pass: true,
    }),
    expect.objectContaining({
      task: "words-transfer",
      kind: "Attempt",
      assisted: false,
      pass: true,
    }),
  ]);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("Import progress (v1 or v2 JSON)").setInputFiles({
    name: "legacy.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        lesson: 0,
        events: [{ lesson: 0, kind: "Guided", pass: true, time: 100 }],
      }),
    ),
  });
  await expect(page.getByText("Imported backup")).toBeVisible();
  const newHref = await page
    .getByRole("link", { name: "Export progress" })
    .getAttribute("href");
  const restored = parse(decodeURIComponent(newHref!.split(",")[1]));
  expect(restored.events).toEqual([
    { lesson: 0, kind: "Guided", pass: true, time: 100 },
  ]);
  expect(restored.academy.events).toEqual([]);
});

test("cancelling startup terminates the worker and leaves exercises available", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Worker", {
      value: class {
        postMessage() {}
        terminate() {
          document.documentElement.dataset.workerStopped = "yes";
        }
      },
    });
  });
  await openAcademy(page);
  await page.getByRole("button", { name: "Enable Python", exact: true }).tap();
  await page.getByRole("button", { name: "Cancel start" }).tap();
  await expect(page.getByText("Python start cancelled.")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(
    "data-worker-stopped",
    "yes",
  );
  await expect(editor(page)).toBeEnabled();
});
