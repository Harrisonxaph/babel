import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function audit(page: Page) {
  const result = await new AxeBuilder({ page }).analyze();
  expect(
    result.violations.map(({ id, nodes }) => [
      id,
      nodes.map((node) => node.target),
    ]),
  ).toEqual([]);
}

test("keyboard navigation, modal focus, reduced motion and live step updates", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Open Word Laboratory" }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to main content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Open Word Laboratory" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { level: 1, name: "Word Laboratory" }),
  ).toBeFocused();
  const next = page.getByRole("button", { name: "Next step", exact: true });
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("status").filter({ hasText: "After line 2" }),
  ).toBeVisible();
  await expect(page.locator("code[aria-current=step]")).toContainText(
    "result = text",
  );
  expect(
    await next.evaluate(
      (button) => getComputedStyle(button).transitionDuration,
    ),
  ).toBe("0s");

  const navigation = page.getByRole("button", {
    name: "Navigation",
    exact: true,
  });
  await navigation.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Babel navigation" });
  const dismiss = dialog.getByRole("button", {
    name: "Close menu",
    exact: true,
  });
  await expect(dismiss).toBeFocused();
  if (browserName === "chromium") {
    const session = await page.context().newCDPSession(page);
    const { nodes } = await session.send("Accessibility.getFullAXTree");
    expect(
      nodes.some(
        (node) =>
          !node.ignored &&
          node.role?.value === "dialog" &&
          node.name?.value === "Babel navigation",
      ),
    ).toBe(true);
    expect(
      nodes.some((node) => !node.ignored && node.role?.value === "main"),
    ).toBe(false);
    await session.detach();
  }
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("button", { name: "Settings", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dismiss).toBeFocused();
  await audit(page);
  if (process.env.SHOTS && browserName === "chromium")
    await page.screenshot({ path: "docs/m13-navigation-390.png" });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(navigation).toBeFocused();

  await page.keyboard.press("Enter");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { level: 1, name: "Settings" }),
  ).toBeFocused();
  await expect(
    page.getByText("Core lessons are available offline."),
  ).toBeVisible();
  await page.keyboard.press("Shift+Tab");
  await expect(navigation).toBeFocused();
  await page.keyboard.press("Enter");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("heading", { level: 1, name: "Settings" }),
  ).toBeFocused();
  await audit(page);
  if (process.env.SHOTS && browserName === "chromium")
    await page.screenshot({
      path: "docs/m13-settings-1440.png",
      fullPage: true,
    });
});

test("local documents and code stay out of requests and learning backups", async ({
  page,
  context,
}) => {
  const privateText = "PRIVATE-RELEASE-TEST salary £51,000";
  const privateCode = "PRIVATE_RELEASE_TEST = 'draft code'";
  const requests: { url: string; method: string; body: string | null }[] = [];
  context.on("request", (request) =>
    requests.push({
      url: request.url(),
      method: request.method(),
      body: request.postData(),
    }),
  );
  await page.goto("/");
  await page
    .getByRole("button", { name: "Document Workspace", exact: true })
    .tap();
  await page
    .getByRole("button", { name: "Add pasted text", exact: true })
    .tap();
  await page.getByLabel("Document title").fill("Private local document");
  await page.getByLabel("Original text", { exact: true }).fill(privateText);
  await page.getByRole("button", { name: "Save document" }).tap();
  await expect(
    page.getByRole("heading", { name: "Private local document" }),
  ).toBeVisible();
  await audit(page);
  await page.getByRole("button", { name: "Challenges", exact: true }).tap();
  await page.getByLabel("Your Python function").fill(privateCode);
  await page.getByRole("button", { name: "Settings", exact: true }).tap();
  const href = await page
    .getByRole("link", { name: "Export progress" })
    .getAttribute("href");
  const progress = decodeURIComponent(href!);
  expect(progress).not.toContain(privateText);
  expect(progress).not.toContain(privateCode);
  await expect(
    page.getByText("Core lessons are available offline."),
  ).toBeVisible();
  const origin = new URL(page.url()).origin;
  expect(
    requests.filter(
      ({ url, method, body }) =>
        !url.startsWith(origin + "/") ||
        url.startsWith(origin + "/python/") ||
        method !== "GET" ||
        body !== null ||
        url.includes("PRIVATE"),
    ),
  ).toEqual([]);
});

test("production shell budget, app manifest and distribution licences", async ({
  request,
}) => {
  const worker = await readFile("dist/sw.js", "utf8");
  const shell = JSON.parse(
    worker.match(/^const files = (.+);$/m)![1],
  ) as string[];
  const assets = await Promise.all(
    shell.map((file) => readFile("dist/" + file)),
  );
  const compressed = assets.reduce(
    (bytes, asset) => bytes + gzipSync(asset).length,
    0,
  );
  expect(compressed).toBeLessThanOrEqual(330 * 1024);
  expect(
    shell.some((path) => path.startsWith("python/") || path.endsWith(".wasm")),
  ).toBe(false);

  const manifestResponse = await request.get("/manifest.webmanifest");
  const manifest = await manifestResponse.json();
  expect(manifest).toMatchObject({
    start_url: "./",
    scope: "./",
    display: "standalone",
  });
  for (const icon of [
    ...manifest.icons,
    { src: "/icons/apple-touch-icon.png", sizes: "180x180" },
  ]) {
    const response = await request.get(
      new URL(icon.src, manifestResponse.url()).href,
    );
    expect(response.headers()["content-type"]).toContain("image/png");
    const png = await response.body();
    const [width, height] = icon.sizes.split("x").map(Number);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
      width,
      height,
    ]);
  }
  expect(
    manifest.icons.some(
      (icon: { purpose?: string }) => icon.purpose === "maskable",
    ),
  ).toBe(true);
  const [frontend, babel, pyodide, python] = await Promise.all(
    ["frontend.md", "Babel.txt", "Pyodide.txt", "CPython.txt"].map(
      async (file) => (await request.get("/licenses/" + file)).text(),
    ),
  );
  for (const library of ["react", "react-dom", "scheduler", "lucide-react"])
    expect(frontend).toContain("## " + library + " -");
  expect(babel).toContain("MIT License");
  expect(pyodide).toContain("Mozilla Public License");
  expect(python).toContain("PYTHON SOFTWARE FOUNDATION LICENSE");
});

test("a good backup restores durable saving after a damaged local record", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("babel.v2"))
      localStorage.setItem("babel.v2", "{damaged");
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Settings", exact: true }).tap();
  const input = page.getByLabel("Import progress (v1 or v2 JSON)");
  for (const value of [
    JSON.stringify({ version: 1, lesson: 0, events: [] }),
    "{bad import",
  ]) {
    if (value.startsWith('{"'))
      page.once("dialog", (dialog) => dialog.accept());
    await input.setInputFiles({
      name: "recovery.json",
      mimeType: "application/json",
      buffer: Buffer.from(value),
    });
    await expect(
      page.getByText(
        value.startsWith('{"')
          ? "Imported backup"
          : "Invalid backup. Progress unchanged.",
      ),
    ).toBeVisible();
  }
  await page
    .getByRole("button", { name: "Language Laboratory", exact: true })
    .tap();
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem("babel.v2")!).events),
    )
    .toEqual([
      expect.objectContaining({ kind: "Viewed", pass: true, lesson: 0 }),
    ]);
});
