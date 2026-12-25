import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { readFileSync } from "node:fs";

if (!process.argv[2]) {
  throw new Error(
    "Run: node scripts/check-pages.mjs http://127.0.0.1:4174/babel/",
  );
}
const url = new URL(process.argv[2]);
assert.equal(url.pathname, "/babel/");
const { version } = JSON.parse(
  readFileSync(new URL("../academy_runtime.json", import.meta.url), "utf-8"),
);

for (const [engine, executablePath] of [
  [chromium, process.env.CHROME],
  [webkit, process.env.WEBKIT],
]) {
  const browser = await engine.launch({ executablePath });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();
    const requests = [];
    context.on("request", (request) => requests.push(new URL(request.url())));
    await page.goto(url.href);
    await page
      .getByRole("button", { name: "Open Word Laboratory", exact: true })
      .waitFor();
    await page.waitForFunction(
      (scope) =>
        navigator.serviceWorker.controller?.scriptURL === scope + "sw.js",
      url.href,
    );
    assert.equal(
      await page.evaluate(
        async () => (await navigator.serviceWorker.ready).scope,
      ),
      url.href,
    );
    assert.equal(
      await page
        .locator('link[rel="apple-touch-icon"]')
        .evaluate((icon) => icon.href),
      new URL("icons/apple-touch-icon.png", url).href,
    );
    const manifest = await page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      if (!link) throw new Error("Missing application manifest");
      const response = await fetch(link.href);
      if (!response.ok)
        throw new Error("Application manifest returned " + response.status);
      return response.json();
    });
    assert.equal(new URL(manifest.start_url, url).href, url.href);
    assert.equal(new URL(manifest.scope, url).href, url.href);
    assert(
      manifest.icons.every(({ src }) =>
        new URL(src, url).pathname.startsWith("/babel/icons/"),
      ),
    );
    assert(
      requests.every(
        (request) =>
          request.origin === url.origin &&
          request.pathname.startsWith("/babel/"),
      ),
    );
    assert(
      !requests.some((request) =>
        request.pathname.startsWith("/babel/python/"),
      ),
    );

    await page.getByRole("button", { name: "Navigation", exact: true }).tap();
    await page.getByRole("button", { name: "Challenges", exact: true }).tap();
    await page
      .getByRole("button", { name: "Enable Python", exact: true })
      .tap();
    await page
      .getByText(/CPython .*Runs in this browser/)
      .waitFor({ timeout: 45_000 });
    await page
      .getByRole("button", { name: "Save Python for offline use" })
      .tap();
    await page
      .getByText("Python is saved for offline use on this browser.")
      .waitFor();
    await context.setOffline(true);
    await page.reload();
    await page.getByRole("button", { name: "Start saved Python" }).tap();
    await page
      .getByText(/CPython .*Runs in this browser/)
      .waitFor({ timeout: 45_000 });
    await page
      .getByLabel("Your Python function")
      .fill(
        "def solve(text):\n    counts = {}\n    for word in text.split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts",
      );
    await page.getByRole("button", { name: "Run checks", exact: true }).tap();
    await page.getByText(/All 4 cases passed/).waitFor();
    const caches = await page.evaluate(() => window.caches.keys());
    assert(caches.includes("babel@%2Fbabel%2F-python-" + version));
    assert(caches.every((name) => name.startsWith("babel@%2Fbabel%2F-")));
    console.log(
      engine.name() +
        " passed mobile startup, install metadata, scoped caches and offline Python at " +
        url.href,
    );
  } finally {
    await browser.close();
  }
}
