import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { tally } from "../Tally";
import { recording, reasoning } from "../playback";
import { parse } from "../lessons";
test("frequency parity, skipped branches and exit", () => {
  const last = recording(18).steps.at(-1)!;
  expect(tally(String(last.values.text), false, 99).ranked).toEqual(
    last.values.ranking,
  );
  expect(tally("stop go go stop", false, 4).ranked).toEqual([
    ["stop", 2],
    ["go", 2],
  ]);
  expect(tally("Go go go!", true, 3).rows).toEqual([
    ["go", 2],
    ["go!", 1],
  ]);
  expect(tally("  ", false, 3).rows).toEqual([]);
  expect(tally("__proto__ 2 1", false, 3).ranked.map(([k]) => k)).toEqual([
    "__proto__",
    "2",
    "1",
  ]);
  const { steps } = recording(14);
  expect(reasoning(14, steps[6], steps[7])).toContain("False");
  expect(reasoning(14, steps.at(-1)!)).toContain("exhausted");
  expect(parse('{"version":1,"lesson":12,"events":[]}').lesson).toBe(12);
});
test("word intelligence mobile walkthrough", async ({ page, browserName }) => {
  await page.goto("/");
  await page.getByText("Open Word Laboratory").click();
  await page.getByText("03 · Word Intelligence").click();
  const next = page.getByLabel("Next step", { exact: true });
  for (let n = 0; n < 4; n++) await next.tap();
  await expect(page.locator(".active")).toContainText("for word in words:");
  const stepper = page.getByRole("region", { name: "Python stepper" });
  await expect(
    stepper.getByRole("status").getByText(/Python assigns "stop"/),
  ).toBeVisible();
  await expect(
    stepper.locator("pre").filter({ hasText: "word str" }),
  ).toContainText("'go' → 'stop'");
  const lesson = (n: number) => page.locator(".track button").nth(n).tap();
  await lesson(3);
  for (let n = 0; n < 11; n++) await next.tap();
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
        path: "docs/m3-" + width + ".png",
        fullPage: true,
      });
    if (width === 375 || width === 1440)
      expect(
        (await new AxeBuilder({ page }).analyze()).violations.map((x) => x.id),
      ).toEqual([]);
  }
  await page.setViewportSize({ width: 375, height: 844 });
  await page.getByText("Read all", { exact: true }).tap();
  await expect(page.locator(".bars strong")).toHaveText(["3", "2", "1"]);
  await page.getByText("Repair", { exact: true }).tap();
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Try again",
  );
  await page.getByLabel("Your answer").fill("counts[word] = old + 1");
  await page.getByText("Check answer").tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct",
  );
  await lesson(4);
  await page.locator("#source").fill("GO go go! stop stop");
  await page.getByText("Lowercase first").tap();
  await lesson(5);
  await expect(page.locator(".bars span")).toHaveText(["go", "stop", "go!"]);
  await page.getByText("Start over").tap();
  await expect(page.locator(".bars")).toHaveText("No entries yet");
  await page.getByText("Next word").tap();
  await expect(page.locator(".bars strong")).toHaveText("1");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.getByText("Sort by frequency")).toBeVisible();
});
