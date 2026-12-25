import { execFileSync } from "node:child_process";
import { chromium, webkit } from "playwright";

const url = process.argv[2];
const runs = Number(process.argv[3] ?? 3);
if (!url || !Number.isInteger(runs) || runs < 1 || runs > 10) {
  throw new Error(
    "Run: node scripts/measure-release.mjs http://127.0.0.1:4173 [runs]",
  );
}

function browserRss(rootPid) {
  if (process.platform !== "linux") return undefined;
  const rows = execFileSync("ps", ["-eo", "pid=,ppid=,rss="], {
    encoding: "utf-8",
  })
    .trim()
    .split("\n")
    .map((row) => row.trim().split(/\s+/).map(Number));
  const tree = new Set([rootPid]);
  let size = 0;
  while (tree.size !== size) {
    size = tree.size;
    for (const [pid, parent] of rows) if (tree.has(parent)) tree.add(pid);
  }
  return Math.round(
    rows.reduce((sum, [pid, , rss]) => sum + (tree.has(pid) ? rss : 0), 0) /
      1024,
  );
}

async function measure(page, rootPid) {
  const before = performance.now();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: "Open Word Laboratory", exact: true })
    .waitFor();
  const coldCoreMs = Math.round(performance.now() - before);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const offlineReadyMs = Math.round(performance.now() - before);

  await page.getByRole("button", { name: "Navigation", exact: true }).tap();
  await page.getByRole("button", { name: "Challenges", exact: true }).tap();
  const beforePython = browserRss(rootPid);
  let peakBrowserRss = beforePython;
  const sampling = setInterval(() => {
    const rss = browserRss(rootPid);
    if (rss !== undefined) peakBrowserRss = Math.max(peakBrowserRss, rss);
  }, 200);
  const startingPython = performance.now();
  try {
    await page
      .getByRole("button", { name: "Enable Python", exact: true })
      .tap();
    await page.getByText(/CPython 3\.12\.7/).waitFor();
  } finally {
    clearInterval(sampling);
  }
  const coldPythonMs = Math.round(performance.now() - startingPython);
  await page.getByRole("button", { name: "Save Python for offline use" }).tap();
  await page
    .getByText("Python is saved for offline use on this browser.")
    .waitFor();
  await page.context().setOffline(true);
  const offlineReload = performance.now();
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Start saved Python" }).waitFor();
  const offlineCoreMs = Math.round(performance.now() - offlineReload);
  const offlineStarting = performance.now();
  await page.getByRole("button", { name: "Start saved Python" }).tap();
  await page.getByText(/CPython 3\.12\.7/).waitFor();
  return {
    coldCoreMs,
    offlineReadyMs,
    coldPythonMs,
    offlineCoreMs,
    offlinePythonMs: Math.round(performance.now() - offlineStarting),
    browserRssBeforePythonMiB: beforePython,
    browserRssPeakDuringPythonMiB: peakBrowserRss,
  };
}

for (const [engine, executablePath] of [
  [chromium, process.env.CHROME],
  [webkit, process.env.WEBKIT],
]) {
  for (let index = 0; index < runs; index++) {
    const server = await engine.launchServer({ executablePath });
    try {
      const browser = await engine.connect(server.wsEndpoint());
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      });
      const levels = await measure(
        await context.newPage(),
        server.process().pid,
      );
      console.log(
        JSON.stringify({
          engine: engine.name(),
          version: browser.version(),
          run: index + 1,
          ...levels,
        }),
      );
      await browser.close();
    } finally {
      await server.close();
    }
  }
}
