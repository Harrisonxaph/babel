import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import traces from "../traces.json" with { type: "json" };
import { preview, parse } from "../lessons";
test("touch layouts and accessibility", async ({ page, browserName }) => {
  await page.goto("/");
  for (const width of [375, 390, 430, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 375) await page.getByText("Open Word Laboratory").tap();
    await expect(page.locator("#source")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if (
      process.env.SHOTS &&
      browserName === "chromium" &&
      [375, 820, 1440].includes(width)
    )
      await page.screenshot({ path: "docs/" + width + ".png", fullPage: true });
    if ([375, 1440].includes(width)) {
      const result = await new AxeBuilder({ page }).analyze();
      expect
        .soft(
          result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        )
        .toEqual([]);
    }
  }
});
test("samples and edge cases", () => {
  traces
    .slice(0, 7)
    .forEach(({ steps }, i) =>
      expect(preview(i, steps[0].values.text)).toBe(
        steps.at(-1)!.values.result,
      ),
    );
  expect(preview(1, "👩‍🚀")).toBe(3);
  expect(preview(1, "")).toBe(0);
  expect(preview(4, "\u001c hello  there \n")).toBe("hello  there");
  expect(preview(4, "\ufeff")).toBe("\ufeff");
  expect(preview(5, "dog? Dog", "dog", "$&")).toBe("$&? Dog");
  expect(preview(5, "🚀", "", "-")).toBe("-🚀-");
  expect(() => parse('{"version":2}')).toThrow();
  expect(() => parse('{"version":1,"lesson":0,"events":[null]}')).toThrow();
});
test("progress, marking, offline reload and restore", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").click();
  const source = page.locator("#source");
  await source.fill("Private note");
  await expect(page.locator(".result")).toHaveText('"Private note"');
  await page.getByText("Reset").click();
  await expect(source).toHaveValue("Indie likes tennis balls");
  await page.getByText("Next lesson").click();
  await source.fill("A 🚀");
  await expect(page.locator(".result")).toHaveText("3");
  await page.getByLabel("Next step").click();
  await page.getByLabel("Next step").click();
  await expect(page.getByText("After line 3 of 3")).toBeVisible();
  await page.getByText("Check answer").click();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Try again",
  );
  await page.getByLabel("Your answer").fill("3");
  await page.getByText("Check answer").click();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await page.getByText("Repair", { exact: true }).click();
  await page.getByLabel("Your answer").fill("result = len(text)");
  await page.getByText("Check answer").click();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText("Count every character")).toBeVisible();
  await page.getByText("Settings", { exact: true }).first().click();
  const href = await page.getByText("Export progress").getAttribute("href");
  const data = decodeURIComponent(href!.split(",")[1]);
  expect(data).not.toContain("Private note");
  const p = parse(data);
  expect(
    p.events.filter((x) => x.kind === "Prediction").map((x) => x.pass),
  ).toEqual([false, true]);
  expect(p.events.at(-1)?.kind).toBe("Repair");
  page.on("dialog", (d) => d.accept());
  await page.locator("[type=file]").setInputFiles({
    name: "test.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...p, lesson: 2 })),
  });
  await expect(page.getByText("Imported backup")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Match mixed capitals")).toBeVisible();
});
test("mobile learner controls and practice modes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByText("Open Word Laboratory").tap();
  await page.getByText("Inspect words & characters").tap();
  await page.getByText("Show characters").tap();
  await page.locator(".tokens button").first().tap();
  await expect(page.getByText(/Piece 1 ·/)).toBeVisible();
  await page.getByLabel("Playback speed").selectOption("2");
  await page.getByText("Play", { exact: true }).tap();
  await page.getByText("Pause", { exact: true }).tap();
  await page.getByLabel("Restart").tap();
  await expect(page.getByText("After line 1 of 3")).toBeVisible();
  await page.locator(".track button").last().tap();
  await page.getByText("Play", { exact: true }).tap();
  await expect(page.getByText("After line 5 of 5")).toBeVisible({
    timeout: 20000,
  });
  await expect(
    page.locator(".grid section").last().locator("pre").last(),
  ).toHaveText("Moon\nmoon");
  for (const [area, mode] of [
    ["Python Workshop", "Implement"],
    ["Challenges", "Transfer"],
  ]) {
    await page.getByRole("button", { name: "Navigation", exact: true }).tap();
    await page.getByRole("button", { name: area }).tap();
    if (area === "Challenges")
      await page.getByRole("button", { name: "Lesson transfers" }).tap();
    await expect(page.getByText(mode, { exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
});
