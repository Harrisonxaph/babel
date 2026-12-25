import { createServer } from "node:http";
import { extname, resolve } from "node:path";
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import python from "../academy_runtime.json" with { type: "json" };

const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".wasm": "application/wasm",
  ".zip": "application/zip",
  ".webmanifest": "application/manifest+json",
};

async function waitForUpdate(page: Page) {
  return page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    const update = new Promise<string>((resolve) => {
      registration.addEventListener(
        "updatefound",
        () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (["installed", "redundant"].includes(installing.state))
              resolve(installing.state);
          });
        },
        { once: true },
      );
    });
    await registration.update().catch(() => {});
    return update;
  });
}

test("a failed precache keeps the old release usable and a completed upgrade preserves local data", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const candidate = resolve("dist");
  const baseline = process.env.BABEL_PREVIOUS_DIST
    ? resolve(process.env.BABEL_PREVIOUS_DIST)
    : candidate;
  const baselineTitle =
    baseline === candidate
      ? "Babel · previous release fixture"
      : (await readFile(resolve(baseline, "index.html"), "utf8")).match(
          /<title>(.*)<\/title>/,
        )![1];
  let stage: "before" | "interrupted" | "after" = "before";
  const temporaryDigest = "1".repeat(64);
  const unrelated = "babel-upgrade-audit-sentinel";
  const server = createServer(async (request, response) => {
    const relative =
      new URL(request.url ?? "/", "http://localhost").pathname.slice(1) ||
      "index.html";
    const root = stage === "before" ? baseline : candidate;
    if (
      stage === "interrupted" &&
      relative.startsWith("assets/") &&
      relative.endsWith(".js")
    ) {
      response.writeHead(503).end();
      return;
    }
    const path = resolve(root, relative);
    if (!path.startsWith(root + "/")) {
      response.writeHead(404).end();
      return;
    }
    try {
      let content: string | Buffer = await readFile(path);
      if (stage === "before" && baseline === candidate) {
        if (relative === "index.html")
          content = content
            .toString()
            .replace(
              /<title>.*<\/title>/,
              "<title>" + baselineTitle + "</title>",
            );
        if (relative === "sw.js")
          content = content
            .toString()
            .replace(
              /const digest = "[a-f0-9]{64}"/,
              'const digest = "' + temporaryDigest + '"',
            );
      }
      if (stage === "interrupted" && relative === "sw.js")
        content = content.toString() + "\n// Interrupted release fixture";
      response
        .writeHead(200, {
          "Content-Type": mime[extname(path)] ?? "application/octet-stream",
          "Cache-Control": "no-store",
          ...(relative.startsWith("python/") ? { Vary: "Origin" } : {}),
        })
        .end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  if (!address || typeof address === "string")
    throw Error("Local fixture port unavailable");
  const origin = "http://127.0.0.1:" + address.port;
  const context = await browser.newContext({ hasTouch: true });
  try {
    const first = await context.newPage();
    await first.goto(origin);
    await expect(first).toHaveTitle(baselineTitle);
    await first.waitForFunction(() => !!navigator.serviceWorker.controller);
    await first.getByRole("button", { name: "Open Word Laboratory" }).tap();
    await first
      .getByRole("button", { name: "Document Workspace", exact: true })
      .tap();
    await first
      .getByRole("button", { name: "Add pasted text", exact: true })
      .tap();
    await first.getByLabel("Document title").fill("Upgrade fixture");
    await first
      .getByLabel("Original text", { exact: true })
      .fill("Salary: £52,000\nLocation: York");
    await first.getByRole("button", { name: "Save document" }).tap();
    await expect(
      first.getByRole("heading", { name: "Upgrade fixture" }),
    ).toBeVisible();
    await first.evaluate(
      async ({ python, unrelated }) => {
        await caches.open(unrelated);
        const cache = await caches.open("babel-python-" + python.version);
        await cache.addAll(
          python.files.map((file) => "/python/" + python.version + "/" + file),
        );
      },
      { python, unrelated },
    );
    if (baseline === candidate) {
      await first.getByRole("button", { name: "Settings", exact: true }).tap();
      await expect(
        first.getByText("Core lessons are available offline."),
      ).toBeVisible();
    }

    const second = await context.newPage();
    await second.goto(origin);
    stage = "interrupted";
    expect(await waitForUpdate(first)).toBe("redundant");
    await context.setOffline(true);
    await second.reload();
    await expect(second).toHaveTitle(baselineTitle);
    await expect(
      second.getByRole("heading", { level: 1, name: "Word Laboratory" }),
    ).toBeVisible();
    await context.setOffline(false);

    stage = "after";
    expect(await waitForUpdate(first)).toBe("installed");
    if (baseline === candidate)
      await expect(first.getByText(/An update is ready/)).toBeVisible();
    await first.close();
    await second.reload();
    await expect(second).toHaveTitle(baselineTitle);
    await second.close();

    const upgraded = await context.newPage();
    await upgraded.goto(origin);
    await expect
      .poll(async () => {
        await upgraded.reload();
        return upgraded.title();
      })
      .toBe("Babel · AI Engineering Academy");
    await upgraded.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await upgraded.reload();
    await expect(
      upgraded.getByRole("heading", { level: 1, name: "Word Laboratory" }),
    ).toBeVisible();
    await upgraded
      .getByRole("button", { name: "Document Workspace", exact: true })
      .tap();
    await expect(
      upgraded.getByRole("heading", { name: "Upgrade fixture" }),
    ).toBeVisible();
    await expect(upgraded.locator(".workspace-source")).toContainText(
      "£52,000",
    );
    await upgraded
      .getByRole("button", { name: "Challenges", exact: true })
      .tap();
    await upgraded.getByRole("button", { name: "Start saved Python" }).tap();
    await expect(upgraded.getByText(/CPython 3\.12\.7/)).toBeVisible({
      timeout: 45_000,
    });
    const keys = await upgraded.evaluate(() => caches.keys());
    expect(keys).toContain(unrelated);
    expect(keys.filter((key) => /^babel-[a-f0-9]{64}$/.test(key))).toHaveLength(
      1,
    );
  } finally {
    await context.close();
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
  }
});
